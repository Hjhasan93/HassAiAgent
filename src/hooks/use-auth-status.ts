"use client";

import { useEffect, useState } from "react";

export type AuthStatus = "loading" | "signed-in" | "signed-out";

/**
 * UI-only sign-in indicator for static pages. Never use it to authorize anything:
 * the server re-verifies the session on every protected route and action.
 */
export function useAuthStatus(): AuthStatus {
  const [status, setStatus] = useState<AuthStatus>("loading");

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    let cancelled = false;

    // Loaded after first paint so the Supabase SDK stays out of the critical bundle.
    import("@/lib/supabase/client").then(({ createClient }) => {
      if (cancelled) return;
      const supabase = createClient();
      supabase.auth.getSession().then(({ data }) => !cancelled && setStatus(data.session ? "signed-in" : "signed-out"));
      const { data } = supabase.auth.onAuthStateChange((_event, session) => setStatus(session ? "signed-in" : "signed-out"));
      unsubscribe = () => data.subscription.unsubscribe();
    });

    return () => {
      cancelled = true;
      unsubscribe?.();
    };
  }, []);

  return status;
}
