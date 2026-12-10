import Link from "next/link";
import { Heart, Hand, Sparkles } from "lucide-react";

export const metadata = {
  title: "من نحن | KRAAKIB STORE",
};

export default function AboutPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <div className="w-20 h-20 rounded-full bg-primary flex items-center justify-center text-accent text-3xl font-bold mx-auto mb-4 shadow-glow">
          K
        </div>
        <h1 className="text-3xl md:text-4xl font-bold text-primary mb-2">
          كراكيب
        </h1>
        <p className="text-accent font-medium">KRAAKIB Handmade</p>
      </div>

      <div className="prose prose-lg max-w-none text-ink/80 leading-relaxed space-y-6">
        <p className="text-center text-lg">
          أهلاً بيك في <strong className="text-primary">KRAAKIB STORE</strong> 🧸
        </p>

        <p>
          إحنا متجر متخصص في المنتجات اليدوية اللطيفة والهدايا المميزة. كل قطعة
          عندنا بتتعمل بإيدينا وبحب، عشان توصل لك حاجة فريدة ومختلفة.
        </p>

        <div className="grid sm:grid-cols-3 gap-6 my-10">
          <div className="text-center p-6 bg-card rounded-card border border-border shadow-card">
            <div className="w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center mx-auto mb-3">
              <Hand className="w-6 h-6 text-accent-dark" />
            </div>
            <h3 className="font-bold text-primary mb-1">صنع يدوي</h3>
            <p className="text-sm text-muted">كل قطعة مصنوعة بحرفية</p>
          </div>
          <div className="text-center p-6 bg-card rounded-card border border-border shadow-card">
            <div className="w-12 h-12 rounded-full bg-gold/20 flex items-center justify-center mx-auto mb-3">
              <Heart className="w-6 h-6 text-gold-dark" />
            </div>
            <h3 className="font-bold text-primary mb-1">بحب</h3>
            <p className="text-sm text-muted">نهتم بكل تفصيلة صغيرة</p>
          </div>
          <div className="text-center p-6 bg-card rounded-card border border-border shadow-card">
            <div className="w-12 h-12 rounded-full bg-pink/20 flex items-center justify-center mx-auto mb-3">
              <Sparkles className="w-6 h-6 text-pink" />
            </div>
            <h3 className="font-bold text-primary mb-1">فريد</h3>
            <p className="text-sm text-muted">تصميمات كيوت ومميزة</p>
          </div>
        </div>

        <p>
          سواء بتدور على هدية لحد عزيز عليك، أو حاجة لطيفة لنفسك، هتلاقي عندنا
          اختيارات كتير من الميداليات والشمومع والبروشات والكروشيه وأكثر.
        </p>

        <p className="text-center">
          لو عندك أي سؤال أو طلب خاص، كلمنا على واتساب — هنرد عليك بسرعة 💚
        </p>
      </div>

      <div className="text-center mt-10">
        <Link
          href="/products"
          className="inline-flex items-center gap-2 bg-primary text-accent font-bold px-8 py-3.5 rounded-btn hover:bg-primary-soft transition-colors"
        >
          تصفح المنتجات
        </Link>
      </div>
    </div>
  );
}
