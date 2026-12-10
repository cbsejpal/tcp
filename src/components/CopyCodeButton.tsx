"use client";

import { useEffect, useRef, useState } from "react";

type CopyStatus = "idle" | "copied" | "error";

/** Client-side leaf button that copies a code block's raw text to the clipboard. */
export function CopyCodeButton({ text }: { text: string }) {
  const [status, setStatus] = useState<CopyStatus>("idle");
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  async function handleCopy() {
    if (resetTimerRef.current) {
      clearTimeout(resetTimerRef.current);
    }

    try {
      await navigator.clipboard.writeText(text);
      setStatus("copied");
    } catch {
      setStatus("error");
    }

    resetTimerRef.current = setTimeout(() => {
      setStatus("idle");
      resetTimerRef.current = null;
    }, 2000);
  }

  const label =
    status === "copied" ? "Copied" : status === "error" ? "Failed" : "Copy";

  const ariaLabel =
    status === "copied"
      ? "Copied code to clipboard"
      : status === "error"
        ? "Failed to copy code"
        : "Copy code to clipboard";

  return (
    <>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={ariaLabel}
        className="absolute top-2.5 right-2.5 inline-flex items-center gap-1.5 rounded-md border border-border bg-surface/90 px-2 py-1 text-xs font-medium text-muted backdrop-blur-xs transition hover:bg-accent-soft hover:text-foreground focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:opacity-75 sm:group-hover:opacity-100"
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          {status === "copied" ? (
            <path d="M20 6L9 17l-5-5" />
          ) : (
            <>
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </>
          )}
        </svg>
        <span>{label}</span>
      </button>
      <span className="sr-only" aria-live="polite">
        {status === "copied"
          ? "Code copied to clipboard"
          : status === "error"
            ? "Could not copy code to clipboard"
            : ""}
      </span>
    </>
  );
}
