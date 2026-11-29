"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getDashboardPath } from "../../lib/user-roles";
import { useDemoAuth } from "../../components/DemoAuthProvider";

export default function DashboardIndexPage() {
  const router = useRouter();
  const { user, ready } = useDemoAuth();

  useEffect(() => {
    if (ready) router.replace(user ? getDashboardPath(user.role) : "/sign-in");
  }, [ready, router, user]);

  return (
    <main className="role-check" aria-live="polite">
      <span className="role-check-spinner" />
      <strong>{!ready ? "Checking your account…" : user ? "Opening your dashboard…" : "Redirecting to sign in…"}</strong>
    </main>
  );
}
