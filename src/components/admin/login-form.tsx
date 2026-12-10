"use client";

import { useActionState } from "react";
import { Loader2, Lock, User } from "lucide-react";
import { signInAdmin, type LoginState } from "@/features/auth/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const ERRORS: Record<string, string> = {
  invalid_credentials: "بيانات الدخول غير صحيحة.",
  not_authorized: "الحساب ده مش مصرح له بالدخول للوحة الإدارة.",
  rate_limited: "محاولات كتير جداً. حاول تاني بعد شوية.",
};

export function LoginForm() {
  const [state, formAction, pending] = useActionState<LoginState, FormData>(
    signInAdmin,
    {}
  );

  return (
    <form action={formAction} className="mt-6 space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="username">اسم المستخدم</Label>
        <div className="relative">
          <User className="text-muted pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2" />
          <Input
            id="username"
            name="username"
            autoComplete="username"
            required
            minLength={3}
            placeholder="raheel"
            className="ps-10"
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
        </p>
      )}

      <Button type="submit" disabled={pending} className="w-full" size="lg">
        {pending && <Loader2 className="size-4 animate-spin" />}
        دخول لوحة الإدارة
      </Button>
    </form>
  );
}
