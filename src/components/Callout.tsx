import type { ReactNode } from "react";

export type CalloutType = "note" | "tip" | "warning" | "tradeoff";

interface CalloutVariant {
  defaultTitle: string;
  containerClass: string;
  titleClass: string;
  icon: ReactNode;
}

const CALLOUT_VARIANTS: Record<CalloutType, CalloutVariant> = {
  note: {
    defaultTitle: "Note",
    containerClass: "border-brand bg-accent-soft",
    titleClass: "text-accent",
    icon: (
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="M12 16v-4" />
        <path d="M12 8h.01" />
      </>
    ),
  },
  tip: {
    defaultTitle: "Tip",
    containerClass:
      "border-emerald-600 bg-emerald-50 dark:border-emerald-400 dark:bg-emerald-950/40",
    titleClass: "text-emerald-800 dark:text-emerald-300",
    icon: (
      <>
        <path d="M9 18h6" />
        <path d="M10 22h4" />
        <path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z" />
      </>
    ),
  },
  warning: {
    defaultTitle: "Warning",
    containerClass:
      "border-rose-600 bg-rose-50 dark:border-rose-400 dark:bg-rose-950/35",
    titleClass: "text-rose-800 dark:text-rose-300",
    icon: (
      <>
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
        <path d="M12 9v4" />
        <path d="M12 17h.01" />
      </>
    ),
  },
  tradeoff: {
    defaultTitle: "Trade-off",
    containerClass: "border-highlight bg-highlight-soft",
    titleClass: "text-highlight",
    icon: (
      <>
        <path d="M12 3v18" />
        <path d="M5 7h14" />
        <path d="M5 7l-2 6h4l-2-6z" />
        <path d="M19 7l-2 6h4l-2-6z" />
      </>
    ),
  },
};

export interface CalloutProps {
  type?: CalloutType;
  title?: string;
  children: ReactNode;
}

/** Server-rendered MDX callout block for notes, tips, warnings, and trade-offs. */
export function Callout({ type = "note", title, children }: CalloutProps) {
  const variant = CALLOUT_VARIANTS[type] ?? CALLOUT_VARIANTS.note;
  const heading = title?.trim() || variant.defaultTitle;

  return (
    <aside
      role="note"
      aria-label={heading}
      className={`my-6 rounded-r-lg border-l-4 px-4 py-3.5 ${variant.containerClass}`}
    >
      <p
        className={`mb-2 flex items-center gap-2 text-sm font-semibold tracking-tight ${variant.titleClass}`}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className="shrink-0"
        >
          {variant.icon}
        </svg>
        <span>{heading}</span>
      </p>
      <div className="text-sm leading-6 text-foreground [&>p]:my-2 [&>p:first-child]:mt-0 [&>p:last-child]:mb-0">
        {children}
      </div>
    </aside>
  );
}
