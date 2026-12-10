import Link from "next/link";
import { MessageCircle } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-primary text-white mt-auto">
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid md:grid-cols-3 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-9 h-9 rounded-full bg-accent/20 flex items-center justify-center text-accent font-bold">
                K
              </div>
              <span className="font-bold text-lg">KRAAKIB STORE</span>
            </div>
            <p className="text-white/70 text-sm leading-relaxed">
              منتجات يدوية مصنوعة بحب ❤️
              <br />
              KRAAKIB Handmade
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-semibold mb-3 text-accent">روابط سريعة</h4>
            <ul className="space-y-2 text-sm text-white/80">
              <li>
                <Link href="/" className="hover:text-accent transition-colors">
                  الرئيسية
                </Link>
              </li>
              <li>
                <Link
                  href="/products"
                  className="hover:text-accent transition-colors"
                >
                  المنتجات
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="hover:text-accent transition-colors"
                >
                  من نحن
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-accent transition-colors">
                  السلة
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold mb-3 text-accent">تواصل معنا</h4>
            <a
              href="https://wa.me/201552992003"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-accent/20 hover:bg-accent/30 text-accent px-4 py-2.5 rounded-btn transition-colors text-sm font-medium"
            >
              <MessageCircle className="w-4 h-4" />
              واتساب: 015 5299 2003
            </a>
          </div>
        </div>

        <div className="border-t border-white/10 mt-10 pt-6 text-center text-white/50 text-xs">
          © {new Date().getFullYear()} KRAAKIB STORE — جميع الحقوق محفوظة
        </div>
      </div>
    </footer>
  );
}
