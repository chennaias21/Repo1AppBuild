"use client";

import { useState } from "react";

/**
 * "Build the formula": the learner taps pieces in order instead of typing. Nothing is evaluated;
 * the assembled text is compared with the accepted answers, exactly as typed answers were.
 */
export default function FormulaBuilder({
  tokens,
  onChange,
  disabled = false,
  result = null,
}: {
  tokens: string[];
  onChange: (formula: string) => void;
  disabled?: boolean;
  /** After checking, colours the answer box green or red. */
  result?: "right" | "wrong" | null;
}) {
  const [picked, setPicked] = useState<number[]>([]);
  const used = new Set(picked);

  function apply(next: number[]) {
    setPicked(next);
    onChange(next.length ? "=" + next.map((i) => tokens[i]).join("") : "");
  }

  const chip = "rounded-lg border px-3 py-1.5 font-mono text-[0.9rem] leading-6 transition-colors [overflow-wrap:anywhere]";
  const box =
    result === "right" ? "border-success bg-success-tint" : result === "wrong" ? "border-danger bg-danger-tint" : "border-line bg-code";

  return (
    <div className="mt-4">
      <p className="text-xs font-bold uppercase tracking-wider text-muted">Your formula</p>
      <div
        role="group"
        aria-label="Your formula, in order"
        className={`mt-2 flex min-h-[3.5rem] flex-wrap items-center gap-2 rounded-xl border-2 border-dashed px-3 py-2.5 ${box}`}
      >
        <span className="font-mono text-lg font-bold text-muted" aria-hidden="true">=</span>
        {picked.length === 0 && <span className="text-sm text-muted">Tap the pieces below, in order.</span>}
        {picked.map((i, pos) => (
          <button
            key={`${i}-${pos}`}
            type="button"
            disabled={disabled}
            aria-label={`Remove ${tokens[i]}`}
            onClick={() => apply(picked.filter((_, p) => p !== pos))}
            className={`${chip} border-primary bg-tint text-ink ${disabled ? "" : "hover:border-danger"}`}
          >
            {tokens[i]}
          </button>
        ))}
      </div>

      <div role="group" aria-label="Available pieces" className="mt-3 flex flex-wrap gap-2">
        {tokens.map((t, i) => (
          <button
            key={i}
            type="button"
            disabled={disabled || used.has(i)}
            onClick={() => apply([...picked, i])}
            className={`${chip} border-line bg-surface text-ink hover:border-primary disabled:cursor-default disabled:opacity-30 disabled:hover:border-line`}
          >
            {t}
          </button>
        ))}
      </div>

      {!disabled && picked.length > 0 && (
        <div className="mt-3 flex gap-4 text-sm font-semibold">
          <button type="button" onClick={() => apply(picked.slice(0, -1))} className="text-link underline">Undo last piece</button>
          <button type="button" onClick={() => apply([])} className="text-link underline">Clear</button>
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        {picked.length ? `Formula so far: =${picked.map((i) => tokens[i]).join("")}` : "No pieces chosen yet"}
      </p>
    </div>
  );
}
