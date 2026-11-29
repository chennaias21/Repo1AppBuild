"use client";

import { useEffect } from "react";

const KEY = "skillsopan:registration-recorded:";

/** Fires the one-off registration logging in the background. Renders nothing. */
export default function RecordRegistration({ userId }: { userId: string }) {
  useEffect(() => {
    try {
      if (localStorage.getItem(KEY + userId)) return; // already done on this device: skip the server call
    } catch {
      // Private mode: carry on and let the server decide.
    }
    fetch("/api/auth/record-registration", { method: "POST" })
      .then((r) => {
        if (r.ok) {
          try {
            localStorage.setItem(KEY + userId, "1");
          } catch {
            // Not important.
          }
        }
      })
      .catch(() => {
        // Admin logging only: never surface this to the learner.
      });
  }, [userId]);

  return null;
}
