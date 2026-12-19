"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Me = { signedIn: boolean; name: string | null };

export const AUTH_CHANGED = "skillsopan:auth-changed";

/**
 * Sign-in state for the header. The header lives in the page layout and is not rebuilt when
 * the learner moves between pages. It checks once per page load, and again whenever sign-in or
 * sign-out happens in this tab, which keeps the number of server calls low.
 */
function useMe(): Me | null {
  const HINT = "skillsopan:signed-in-hint";
  const [me, setMe] = useState<Me | null>(null);
  const [tick, setTick] = useState(0);

  // Checked once when the page loads, and again when the learner signs in or out, or comes back to the tab.
  useEffect(() => {
    const bump = () => setTick((t) => t + 1);
    let hidden = 0;
    const onVis = () => {
      if (document.visibilityState === "hidden") hidden = Date.now();
      else if (hidden && Date.now() - hidden > 5 * 60 * 1000) bump();
    };
    window.addEventListener(AUTH_CHANGED, bump);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.removeEventListener(AUTH_CHANGED, bump);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  useEffect(() => {
    let alive = true;
    // Show the last known state straight away, so a signed-in learner never sees "Log in" flash up.
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage is only readable in the browser, after hydration
      if (localStorage.getItem(HINT) === "1") setMe((m) => m ?? { signedIn: true, name: null });
    } catch {
      // Private mode: no hint, that is fine.
    }

    async function check(attempt: number) {
      try {
        const r = await fetch("/api/me", { cache: "no-store" });
        if (!r.ok) throw new Error("status " + r.status);
        const data = (await r.json()) as Me;
        if (!alive) return;
        setMe(data);
        try {
          if (data.signedIn) localStorage.setItem(HINT, "1");
          else localStorage.removeItem(HINT);
        } catch {
          // Not important.
        }
      } catch {
        // A failed check (network blip, slow server) must NOT look like signing out. Try again once,
        // then keep whatever we showed before.
        if (attempt < 2 && alive) setTimeout(() => check(attempt + 1), 1500);
        else if (alive) setMe((m) => m ?? { signedIn: false, name: null });
      }
    }
    check(1);
    return () => {
      alive = false;
    };
  }, [tick]);

  return me;
}

export default function HeaderActions({ variant, onNavigate }: { variant: "desktop" | "mobile"; onNavigate?: () => void }) {
  const me = useMe();
  const router = useRouter();

  async function signOut() {
    onNavigate?.();
    await createClient().auth.signOut();
    try {
      localStorage.removeItem("skillsopan:signed-in-hint");
    } catch {
      // Not important.
    }
    window.dispatchEvent(new Event(AUTH_CHANGED));
    router.push("/");
    router.refresh();
  }

  const signedIn = Boolean(me?.signedIn);
  const loading = me === null;

  if (variant === "mobile") {
    if (loading) return null;
    return (
      <>
        <li className="border-b border-line">
          {signedIn ? (
            <Link href="/dashboard" onClick={onNavigate} className="block py-3 font-semibold text-primary">My dashboard</Link>
          ) : (
            <Link href="/login" onClick={onNavigate} className="block py-3 font-semibold text-ink">Log in</Link>
          )}
        </li>
        {signedIn ? (
          <li className="border-b border-line">
            <button type="button" onClick={signOut} className="block w-full py-3 text-left font-semibold text-ink">Sign out</button>
          </li>
        ) : (
          <li className="pt-4">
            <Link href="/free" onClick={onNavigate} className="block rounded-lg bg-cta px-5 py-3 text-center text-lg font-semibold text-cta-ink">Start free</Link>
          </li>
        )}
      </>
    );
  }

  return (
    <div className="hidden items-center gap-4 lg:flex" aria-busy={loading}>
      {loading ? (
        <span className="inline-block h-10 w-36" aria-hidden="true" />
      ) : signedIn ? (
        <>
          <Link href="/dashboard" className="rounded-lg bg-cta px-5 py-2.5 text-[0.95rem] font-semibold text-cta-ink hover:brightness-110">
            My dashboard
          </Link>
          <button type="button" onClick={signOut} className="text-[0.95rem] font-semibold text-ink hover:underline">
            Sign out
          </button>
        </>
      ) : (
        <>
          <Link href="/login" className="text-[0.95rem] font-semibold text-ink hover:underline">Log in</Link>
          <Link href="/free" className="rounded-lg bg-cta px-5 py-2.5 text-[0.95rem] font-semibold text-cta-ink hover:brightness-110">
            Start free
          </Link>
        </>
      )}
    </div>
  );
}
