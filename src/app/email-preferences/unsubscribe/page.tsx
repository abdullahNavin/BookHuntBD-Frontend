"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BellOff, Loader2 } from "lucide-react";
import { api } from "@/lib/axios";

function UnsubscribeContent() {
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const [status, setStatus] = useState<"ready" | "submitting" | "done" | "error">("ready");

  const confirmPause = async () => {
    setStatus("submitting");
    try {
      await api.post("/api/users/email-preferences/unsubscribe", { token });
      setStatus("done");
    } catch {
      setStatus("error");
    }
  };

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-xl items-center px-4 py-12 sm:px-6">
      <section className="w-full rounded-3xl border p-7 text-center shadow-[0_20px_50px_-38px_rgba(32,42,36,0.4)] sm:p-10" style={{ backgroundColor: "var(--color-bg-card)", borderColor: "var(--color-border)" }}>
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl" style={{ backgroundColor: "var(--color-bg-muted)", color: "var(--color-primary)" }}>
          <BellOff className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="font-serif text-2xl font-semibold" style={{ color: "var(--color-text-primary)" }}>Pause price alert emails?</h1>
        {status === "done" ? (
          <p className="mt-3 text-sm" role="status" style={{ color: "var(--color-text-secondary)" }}>Price alert emails are paused. Your saved alerts remain in your account.</p>
        ) : status === "error" ? (
          <p className="mt-3 text-sm" role="alert" style={{ color: "var(--color-danger)" }}>This link is invalid or has already been used. You can manage email preferences from your alerts page.</p>
        ) : (
          <>
            <p className="mt-3 text-sm leading-6" style={{ color: "var(--color-text-secondary)" }}>
              Your existing price alerts will stay saved. Email notifications stop only after you confirm below.
            </p>
            {!token && <p className="mt-3 text-sm" role="alert" style={{ color: "var(--color-danger)" }}>This preference link is missing its token.</p>}
            <button
              type="button"
              onClick={confirmPause}
              disabled={!token || status === "submitting"}
              className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-[var(--color-on-primary)] disabled:opacity-50"
              style={{ backgroundColor: "var(--color-primary)" }}
            >
              {status === "submitting" && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              Confirm pause
            </button>
          </>
        )}
        <div className="mt-6">
          <Link href="/" className="text-sm font-semibold underline underline-offset-4" style={{ color: "var(--color-primary)" }}>Return to BookHuntBD</Link>
        </div>
      </section>
    </main>
  );
}

export default function UnsubscribePage() {
  return (
    <Suspense fallback={<main className="min-h-[60vh]" aria-busy="true" />}>
      <UnsubscribeContent />
    </Suspense>
  );
}
