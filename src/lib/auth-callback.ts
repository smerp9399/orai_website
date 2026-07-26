/** Parse Supabase auth params from query string and/or URL hash. */
export function readAuthCallbackParams(search: string, hash: string) {
  const fromSearch = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
  const fromHash = new URLSearchParams(hash.startsWith("#") ? hash.slice(1) : hash);

  const get = (key: string) => fromSearch.get(key) || fromHash.get(key) || undefined;

  return {
    code: get("code"),
    next: get("next"),
    error: get("error"),
    errorCode: get("error_code"),
    errorDescription: get("error_description"),
  };
}

export function formatAuthErrorMessage(
  error?: string | null,
  errorCode?: string | null,
  errorDescription?: string | null,
) {
  const code = (errorCode ?? "").toLowerCase();
  const description = decodeURIComponent((errorDescription ?? "").replace(/\+/g, " ")).trim();
  const raw = (error ?? "").toLowerCase();

  if (code === "otp_expired" || description.toLowerCase().includes("expired")) {
    return "That email link is invalid or has expired. Request a new magic link and open it once.";
  }
  if (raw === "access_denied") {
    return description || "Sign-in was denied. Request a new magic link and try again.";
  }
  return description || error || "Sign-in failed. Please try again.";
}

export function hasAuthCallbackParams(params: ReturnType<typeof readAuthCallbackParams>) {
  return Boolean(params.code || params.error || params.errorCode || params.errorDescription);
}
