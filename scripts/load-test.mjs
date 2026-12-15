#!/usr/bin/env node
/**
 * KRAAKIB — Load test (zero dependencies, Node >= 18)
 *
 * يضرب الموقع الحي بزائرين متزامنين على مراحل ويقيس:
 *   - زمن الاستجابة p50 / p95 / p99
 *   - نسبة الأخطاء (غير 2xx/3xx)
 *   - الطلبات في الثانية (RPS)
 *
 * الاستخدام:
 *   node scripts/load-test.mjs                      # اختبار سريع (100 → 1000 زائر)
 *   node scripts/load-test.mjs --full               # اختبار كامل (100 → 5000 زائر)
 *   node scripts/load-test.mjs --url https://...    # هدف مخصص
 *   node scripts/load-test.mjs --only homepage      # مسار واحد بس
 *
 * المسارات المختبرة (نفس رحلة الزائر الحقيقية):
 *   homepage     الصفحة الرئيسية (ISR + CDN)
 *   product      صفحة منتج (ISR + CDN)
 *   shop         صفحة المتجر (ISR + CDN)
 *   search       بحث (ديناميكي — بيضرب الداتابيز كل مرة)
 *   visit        بيكون عدّ الزوار (كتابة في الداتابيز لكل زيارة)
 *   health       /api/health (أخف endpoint)
 *
 * ملحوظة: الاختبار بيولّد زيارات حقيقية في جدول الزوار — ده مقصود عشان
 * نقيس الحمل الحقيقي، بس لو مش عايز تلوّث البيانات شغّل --only homepage,product,shop
 */

const args = process.argv.slice(2);
const get = (name, def) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : def;
};
const has = (name) => args.includes(`--${name}`);

const BASE = (get("url", "https://kraakib.vercel.app") || "").replace(/\/$/, "");
const FULL = has("full");
const ONLY = get("only", null)?.split(",").map((s) => s.trim()).filter(Boolean);

const SCENARIOS = {
  homepage: { method: "GET", path: "/ar" },
  product: { method: "GET", path: "/ar/product/cute-bear-keychain" },
  shop: { method: "GET", path: "/ar/shop" },
  search: { method: "GET", path: "/ar/shop?q=%D8%AF%D8%A8" },
  health: { method: "GET", path: "/api/health" },
  visit: {
    method: "POST",
    path: "/api/visit",
    body: () => ({
      visitorId: `loadtest-${Math.random().toString(36).slice(2, 14)}`,
      path: "/ar",
      locale: "ar",
      device: "desktop",
      pageview: true,
    }),
  },
};

const STAGES = FULL
  ? [100, 250, 500, 1000, 2000, 3000, 5000]
  : [100, 250, 500, 1000];
const STAGE_SECONDS = FULL ? 30 : 20;
const WARMUP_SECONDS = 5;

const selected = ONLY ? ONLY.filter((s) => SCENARIOS[s]) : Object.keys(SCENARIOS);
if (!selected.length) {
  console.error("مفيش سيناريو صالح. المتاح:", Object.keys(SCENARIOS).join(", "));
  process.exit(1);
}

function percentile(sorted, p) {
  if (!sorted.length) return 0;
  const idx = Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1);
  return sorted[Math.max(0, idx)];
}

async function hitOnce(scenario, signal) {
  const s = SCENARIOS[scenario];
  const t0 = performance.now();
  try {
    const res = await fetch(BASE + s.path, {
      method: s.method,
      signal,
      headers: {
        "user-agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36",
        ...(s.body ? { "content-type": "application/json" } : {}),
      },
      body: s.body ? JSON.stringify(s.body()) : undefined,
    });
    // استهلاك الـ body عشان الاتصال يرجع للـ pool
    await res.arrayBuffer().catch(() => {});
    const ms = performance.now() - t0;
    return { ok: res.status >= 200 && res.status < 400, status: res.status, ms };
  } catch (e) {
    return { ok: false, status: 0, ms: performance.now() - t0, err: e.name || "fetch-error" };
  }
}

async function runStage(concurrency, seconds) {
  const stats = new Map(selected.map((s) => [s, { times: [], errors: 0, total: 0, statuses: new Map() }]));
  const deadline = Date.now() + seconds * 1000;
  const controller = new AbortController();

  async function worker() {
    while (Date.now() < deadline) {
      // كل worker يلف على السيناريوهات بالتساوي — محاكاة زائر بيتنقل بين الصفحات
      for (const scenario of selected) {
        if (Date.now() >= deadline) break;
        const r = await hitOnce(scenario, controller.signal);
        const st = stats.get(scenario);
        st.total++;
        st.times.push(r.ms);
        if (!r.ok) st.errors++;
        st.statuses.set(r.status, (st.statuses.get(r.status) || 0) + 1);
      }
    }
  }

  const workers = Array.from({ length: concurrency }, () => worker());
  await Promise.all(workers);

  const rows = [];
  for (const [scenario, st] of stats) {
    st.times.sort((a, b) => a - b);
    rows.push({
      scenario,
      total: st.total,
      rps: st.total / seconds,
      errors: st.errors,
      errPct: st.total ? (st.errors / st.total) * 100 : 0,
      p50: percentile(st.times, 50),
      p95: percentile(st.times, 95),
      p99: percentile(st.times, 99),
      statuses: [...st.statuses.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4),
    });
  }
  return rows;
}

const fmt = (n, d = 0) => n.toLocaleString("en-US", { maximumFractionDigits: d, minimumFractionDigits: d });

console.log("═".repeat(78));
console.log(`  KRAAKIB load test  →  ${BASE}`);
console.log(`  السيناريوهات: ${selected.join("، ")}`);
console.log(`  المراحل: ${STAGES.join(" → ")} زائر متزامن × ${STAGE_SECONDS}ث`);
console.log("═".repeat(78));

let brokeAt = null;
for (const stage of STAGES) {
  console.log(`\n▶ المرحلة: ${fmt(stage)} زائر متزامن (تسخين ${WARMUP_SECONDS}ث)…`);
  await runStage(Math.min(stage, 50), WARMUP_SECONDS); // تسخين خفيف
  const rows = await runStage(stage, STAGE_SECONDS);

  console.log(
    `  ${"المسار".padEnd(10)} ${"طلب/ث".padStart(8)} ${"أخطاء%".padStart(7)} ${"p50".padStart(8)} ${"p95".padStart(8)} ${"p99".padStart(8)}  الحالات`
  );
  let stageBroke = false;
  for (const r of rows) {
    const flag = r.errPct > 5 ? "  ⚠" : "";
    if (r.errPct > 5) stageBroke = true;
    console.log(
      `  ${r.scenario.padEnd(10)} ${fmt(r.rps, 1).padStart(8)} ${fmt(r.errPct, 1).padStart(6)}% ${fmt(r.p50).padStart(7)}ms ${fmt(r.p95).padStart(7)}ms ${fmt(r.p99).padStart(7)}ms  ${r.statuses.map(([c, n]) => `${c}×${n}`).join(" ")}${flag}`
    );
  }
  if (stageBroke && !brokeAt) brokeAt = stage;
}

console.log("\n" + "═".repeat(78));
if (brokeAt) {
  console.log(`  النتيجة: الموقع بدأ يتعثر عند ~${fmt(brokeAt)} زائر متزامن (أخطاء > 5%).`);
} else {
  console.log(`  النتيجة: الموقع صمد قدام ${fmt(STAGES[STAGES.length - 1])} زائر متزامن من غير أخطاء تذكر.`);
}
console.log("═".repeat(78));
