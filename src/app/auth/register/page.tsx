"use client";

import { Suspense, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { signUp, signIn } from "@/lib/auth";
import { toast } from "sonner";
import { BookOpen, Loader2 } from "lucide-react";
import { safeReturnTo } from "@/lib/return-to";

const registerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),
  email: z.string().trim().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

function RegisterPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnTo = safeReturnTo(searchParams.get("returnTo"));
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const authPendingRef = useRef(false);

  const form = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  const onSubmit = async (data: RegisterFormValues) => {
    if (authPendingRef.current) return;
    authPendingRef.current = true;
    try {
      await signUp.email({
        name: data.name,
        email: data.email,
        password: data.password,
        fetchOptions: {
          onResponse: (ctx) => {
            if (ctx.response.ok) {
              router.replace(returnTo);
              router.refresh();
            }
          },
          onError: (ctx) => {
            toast.error(ctx.error.message || "Registration failed");
          },
        },
      });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "We couldn’t reach the registration service. Try again.");
    } finally {
      authPendingRef.current = false;
    }
  };

  const handleGoogleSignIn = async () => {
    if (authPendingRef.current || form.formState.isSubmitting) return;
    authPendingRef.current = true;
    setIsGoogleLoading(true);
    try {
      await signIn.social({
        provider: "google",
        callbackURL: `${window.location.origin}${returnTo}`,
        fetchOptions: {
          onError: (ctx) => {
            toast.error(ctx.error.message || "Google sign-in failed");
          },
        },
      });
    } catch {
      toast.error("Google sign-in failed");
    } finally {
      authPendingRef.current = false;
      setIsGoogleLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center px-4 py-12">
      <div
        className="w-full max-w-sm rounded-2xl border p-8 shadow-sm"
        style={{ backgroundColor: "var(--color-bg-card)", borderColor: "var(--color-border)" }}
      >
        <div className="flex flex-col items-center mb-8">
          <BookOpen aria-hidden="true" className="w-10 h-10 mb-4" style={{ color: "var(--color-primary)" }} />
          <h1 className="text-2xl font-bold" style={{ color: "var(--color-text-primary)" }}>Create an account</h1>
          <p className="text-sm mt-2 text-center" style={{ color: "var(--color-text-secondary)" }}>
            Join BookHuntBD to start saving your favorite books
          </p>
        </div>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="register-name" className="text-sm font-medium" style={{ color: "var(--color-text-primary)" }}>Full Name</label>
            <input
              type="text"
              autoComplete="name"
              {...form.register("name")}
              id="register-name"
              aria-invalid={form.formState.errors.name ? true : undefined}
              aria-describedby={form.formState.errors.name ? "register-name-error" : undefined}
              className="min-h-11 w-full px-3 py-2 rounded-lg text-sm border focus:ring-2 focus:ring-opacity-50 transition-shadow outline-none"
              style={{
                backgroundColor: "var(--color-bg-muted)",
                borderColor: form.formState.errors.name ? "var(--color-danger)" : "var(--color-border)",
                color: "var(--color-text-primary)",
              }}
              onFocus={(e) => (e.currentTarget.style.boxShadow = `0 0 0 2px var(--color-primary)`)}
              onBlur={(e) => (e.currentTarget.style.boxShadow = "none")}
            />
            {form.formState.errors.name && (
              <p id="register-name-error" className="text-xs" style={{ color: "var(--color-danger)" }}>{form.formState.errors.name.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="register-email" className="text-sm font-medium" style={{ color: "var(--color-text-primary)" }}>Email</label>
            <input
              type="email"
              autoComplete="email"
              {...form.register("email")}
              id="register-email"
              aria-invalid={form.formState.errors.email ? true : undefined}
              aria-describedby={form.formState.errors.email ? "register-email-error" : undefined}
              className="min-h-11 w-full px-3 py-2 rounded-lg text-sm border focus:ring-2 focus:ring-opacity-50 transition-shadow outline-none"
              style={{
                backgroundColor: "var(--color-bg-muted)",
                borderColor: form.formState.errors.email ? "var(--color-danger)" : "var(--color-border)",
                color: "var(--color-text-primary)",
              }}
              onFocus={(e) => (e.currentTarget.style.boxShadow = `0 0 0 2px var(--color-primary)`)}
              onBlur={(e) => (e.currentTarget.style.boxShadow = "none")}
            />
            {form.formState.errors.email && (
              <p id="register-email-error" className="text-xs" style={{ color: "var(--color-danger)" }}>{form.formState.errors.email.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label htmlFor="register-password" className="text-sm font-medium" style={{ color: "var(--color-text-primary)" }}>Password</label>
            <input
              type="password"
              autoComplete="new-password"
              {...form.register("password")}
              id="register-password"
              aria-invalid={form.formState.errors.password ? true : undefined}
              aria-describedby={form.formState.errors.password ? "register-password-error" : undefined}
              className="min-h-11 w-full px-3 py-2 rounded-lg text-sm border focus:ring-2 focus:ring-opacity-50 transition-shadow outline-none"
              style={{
                backgroundColor: "var(--color-bg-muted)",
                borderColor: form.formState.errors.password ? "var(--color-danger)" : "var(--color-border)",
                color: "var(--color-text-primary)",
              }}
              onFocus={(e) => (e.currentTarget.style.boxShadow = `0 0 0 2px var(--color-primary)`)}
              onBlur={(e) => (e.currentTarget.style.boxShadow = "none")}
            />
            {form.formState.errors.password && (
              <p id="register-password-error" className="text-xs" style={{ color: "var(--color-danger)" }}>{form.formState.errors.password.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={form.formState.isSubmitting || isGoogleLoading}
            className="min-h-11 w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium mt-6 transition-opacity hover:opacity-90 disabled:opacity-50"
            style={{ backgroundColor: "var(--color-primary)", color: "var(--color-on-primary)" }}
          >
            {form.formState.isSubmitting && <Loader2 aria-hidden="true" className="w-4 h-4 animate-spin" />}
            Sign Up
          </button>
        </form>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t" style={{ borderColor: "var(--color-border)" }}></div>
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="px-2" style={{ backgroundColor: "var(--color-bg-card)", color: "var(--color-text-muted)" }}>
              Or continue with
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={isGoogleLoading || form.formState.isSubmitting}
          aria-busy={isGoogleLoading}
          className="min-h-11 w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium border transition-colors hover:bg-[var(--color-bg-card)]/5 disabled:opacity-50"
          style={{ borderColor: "var(--color-border)", color: "var(--color-text-primary)" }}
        >
          {isGoogleLoading ? (
            <Loader2 aria-hidden="true" className="w-4 h-4 animate-spin" />
          ) : (
            <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" className="w-4 h-4" xmlns="http://www.w3.org/2000/svg"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" /><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" /><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" /><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" /></svg>
          )}
          Google
        </button>

        <p className="mt-6 text-center text-sm" style={{ color: "var(--color-text-secondary)" }}>
          Already have an account?{" "}
          <Link href={`/auth/login?returnTo=${encodeURIComponent(returnTo)}`} className="font-medium hover:underline" style={{ color: "var(--color-primary)" }}>
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="min-h-[calc(100vh-140px)]" aria-hidden="true" />}>
      <RegisterPageContent />
    </Suspense>
  );
}
