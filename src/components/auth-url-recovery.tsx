import { useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

import {
  formatAuthErrorMessage,
  hasAuthCallbackParams,
  readAuthCallbackParams,
} from "@/lib/auth-callback";
import { safeAuthNextPath } from "@/lib/supabase-env";

/**
 * Supabase sometimes redirects auth failures (and older email links) to the
 * Site URL (`/`) instead of `/auth/callback`. Catch those params and route
 * users to the right place with a clear message.
 */
export function AuthUrlRecovery() {
  const navigate = useNavigate();

  useEffect(() => {
    if (typeof window === "undefined") return;

    const path = window.location.pathname;
    if (path === "/auth/callback" || path.startsWith("/auth/callback/")) return;

    const params = readAuthCallbackParams(window.location.search, window.location.hash);
    if (!hasAuthCallbackParams(params)) return;

    const next = safeAuthNextPath(params.next);
    const cleanUrl = `${window.location.origin}${path}`;

    if (params.error || params.errorCode || params.errorDescription) {
      const message = formatAuthErrorMessage(
        params.error,
        params.errorCode,
        params.errorDescription,
      );
      window.history.replaceState({}, "", cleanUrl);
      void navigate({
        to: "/sign-in",
        search: { error: message, next },
      });
      return;
    }

    if (params.code) {
      const callback = new URL("/auth/callback", window.location.origin);
      callback.searchParams.set("code", params.code);
      callback.searchParams.set("next", next);
      window.location.replace(callback.toString());
    }
  }, [navigate]);

  return null;
}
