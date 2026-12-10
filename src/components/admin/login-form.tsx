"use client";

import { useActionState } from "react";
import { Loader2, Lock, Mail } from "lucide-react";
import { signInAdmin, type LoginState } from "@/features/auth/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const ERRORS: Record<string, string> = {
  invalid_credentials: "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
  not_authorized: "الحساب ده مش مصرّح له بالدخول للوحة الإدارة.",
  rate_limited: "محاولات كتير جداً. حاول تاني بعد 5 دقايق.",
  network:
    "تعذّر الوصول لقاعدة البيانات (Supabase) — المشكلة في الاتصال مش في بياناتك. جرّب تاني بعد لحظات.",
  server_config:
    "إعدادات الاتصال بقاعدة البيانات ناقصة على السيرفر. تأكد من متغيّرات البيئة NEXT_PUBLIC_SUPABASE_URL و NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.",
  server_error: "حصل خطأ في السيرفر أثناء تسجيل الدخول. جرّب تاني.",
  missing_session_secret:
    "المتغيّر ADMIN_SESSION_SECRET ناقص على السيرفر — لازم يكون 32 حرف على الأقل.",
};

export function LoginForm() {
  const [state, formAction, pending] = useActionState<LoginState, FormData>(
    signInAdmin,
    {}
  );

  return (
    <form action={formAction} className="mt-6 space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="email">البريد الإلكتروني</Label>
        <div className="relative">
          <Mail className="text-muted pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2" />
          <Input
            id="email"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            dir="ltr"
            required
            placeholder="kraakib033@gmail.com"
            className="ps-10 text-start"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="password">كلمة المرور</Label>
        <div className="relative">
          <Lock className="text-muted pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2" />
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            minLength={6}
            placeholder="••••••••"
            className="ps-10"
          />
        </div>
      </div>

      {state.error && (
        <p
          role="alert"
          className="rounded-none border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
        >
          {ERRORS[state.error] ?? "حدث خطأ غير متوقع."}
          {state.detail && (
            <span className="mt-1 block font-mono text-[10px] opacity-70" dir="ltr">
              {state.detail}
            </span>
          )}
        </p>
      )}

      <Button type="submit" disabled={pending} className="w-full" size="lg">
        {pending && <Loader2 className="size-4 animate-spin" />}
        دخول لوحة الإدارة
      </Button>
    </form>
  );
}
