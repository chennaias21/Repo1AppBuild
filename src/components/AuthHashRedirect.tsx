"use client";

import { useEffect } from "react";

/**
 * Safety net for password-reset links. If the reset email lands on any page other than /auth/reset
 * (for example the home page, when the redirect address is not on Supabase's allowed list), the
 * tokens arrive in the address after the "#". Forward them to the reset page so the learner can
 * choose a new password instead of just seeing the home page.
 */
export default function AuthHashRedirect() {
  useEffect(() => {
    if (window.location.pathname.startsWith("/auth/reset")) return;
    const hash = window.location.hash;
    if (!hash) return;
    const params = new URLSearchParams(hash.replace(/^#/, ""));
    const isRecovery = params.get("type") === "recovery" && params.get("access_token");
    const isAuthError = params.get("error_code") === "otp_expired" || params.get("error") === "access_denied";
    if (isRecovery || isAuthError) window.location.replace("/auth/reset" + hash);
  }, []);
  return null;
}
