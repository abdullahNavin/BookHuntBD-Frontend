"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "@/lib/auth";
import { safeReturnTo } from "@/lib/return-to";
import { Loader2 } from "lucide-react";
import Link from "next/link";
import { ErrorMessage } from "@/components/shared/ErrorMessage";

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { data: session, isPending, error, refetch } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const returnTo = safeReturnTo(pathname);

  useEffect(() => {
    if (!isPending && !error && !session) {
      router.replace(`/auth/login?returnTo=${encodeURIComponent(returnTo)}`);
    }
  }, [isPending, error, session, router, returnTo]);

  if (isPending || (!session && !error)) {
    return (
      <div
        className="flex flex-1 items-center justify-center h-64"
        role="status"
        aria-live="polite"
      >
        <Loader2
          className="w-6 h-6 animate-spin"
          aria-hidden="true"
          style={{ color: "var(--color-primary)" }}
        />
        <span className="sr-only">Checking your session…</span>
      </div>
    );
  }

  if (!session && error) {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6">
        <ErrorMessage
          message="We couldn’t verify your session. Check your connection and try again."
          onRetry={() => { void refetch(); }}
        />
        <p className="text-center text-sm text-[var(--color-text-secondary)]">
          If this keeps happening, <Link
            href={`/auth/login?returnTo=${encodeURIComponent(returnTo)}`}
            className="font-medium text-[var(--color-primary)] underline underline-offset-4"
          >log in again</Link>.
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
