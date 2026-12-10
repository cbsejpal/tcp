"use client";

import { useEffect, useId, useState, useSyncExternalStore } from "react";
import type { MermaidConfig } from "mermaid";

type RenderState =
  | { status: "loading" }
  | { status: "ready"; svg: string }
  | { status: "error"; message: string };

const LIGHT_THEME_VARS: NonNullable<MermaidConfig["themeVariables"]> = {
  darkMode: false,
  background: "#ffffff",
  primaryColor: "#eef0fc",
  primaryTextColor: "#0f172a",
  primaryBorderColor: "#6f76d9",
  secondaryColor: "#fff7ed",
  secondaryTextColor: "#0f172a",
  secondaryBorderColor: "#c2410c",
  tertiaryColor: "#f8fafc",
  tertiaryTextColor: "#0f172a",
  tertiaryBorderColor: "#cbd5e1",
  lineColor: "#475569",
  textColor: "#0f172a",
  clusterBkg: "#f8fafc",
  clusterBorder: "#cbd5e1",
  fontFamily: "var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif",
};

const DARK_THEME_VARS: NonNullable<MermaidConfig["themeVariables"]> = {
  darkMode: true,
  background: "#111a2e",
  primaryColor: "#1b2544",
  primaryTextColor: "#e2e8f0",
  primaryBorderColor: "#6f76d9",
  secondaryColor: "#2c1f19",
  secondaryTextColor: "#e2e8f0",
  secondaryBorderColor: "#fb923c",
  tertiaryColor: "#0b1020",
  tertiaryTextColor: "#e2e8f0",
  tertiaryBorderColor: "#334155",
  lineColor: "#94a3b8",
  textColor: "#e2e8f0",
  clusterBkg: "#0b1020",
  clusterBorder: "#334155",
  fontFamily: "var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif",
};

// Serialize mermaid.initialize + mermaid.render across multiple diagrams on a page.
let renderQueue: Promise<void> = Promise.resolve();

function renderMermaidDiagram(
  id: string,
  chart: string,
  isDark: boolean,
): Promise<string> {
  const task = renderQueue.then(async () => {
    const { default: mermaid } = await import("mermaid");
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: "strict",
      suppressErrorRendering: true,
      theme: "base",
      themeVariables: isDark ? DARK_THEME_VARS : LIGHT_THEME_VARS,
    });
    const { svg } = await mermaid.render(id, chart);
    return svg;
  });

  // Keep the shared queue alive even if one diagram has a syntax error.
  renderQueue = task.then(
    () => undefined,
    () => undefined,
  );
  return task;
}

function subscribeDarkMode(callback: () => void) {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function getDarkSnapshot() {
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function getServerDarkSnapshot() {
  return false;
}

/** Lazy client-side renderer for fenced ```mermaid architecture diagrams. */
export function Mermaid({ chart }: { chart: string }) {
  const rawId = useId();
  const isDark = useSyncExternalStore(
    subscribeDarkMode,
    getDarkSnapshot,
    getServerDarkSnapshot,
  );
  const [state, setState] = useState<RenderState>({ status: "loading" });

  useEffect(() => {
    let cancelled = false;
    // Mermaid passes the id to querySelector; strip React 19's non-alphanumeric chars.
    const safeId = `mermaid-${rawId.replace(/[^a-zA-Z0-9]/g, "")}-${isDark ? "dark" : "light"}`;

    renderMermaidDiagram(safeId, chart, isDark)
      .then((svg) => {
        if (!cancelled) {
          setState({ status: "ready", svg });
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          const message =
            error instanceof Error ? error.message : "Failed to render diagram.";
          setState({ status: "error", message });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [chart, isDark, rawId]);

  if (state.status === "ready") {
    return (
      <div
        data-mermaid-diagram=""
        role="img"
        aria-label="Architecture diagram"
        className="overflow-x-auto rounded-lg border border-border bg-surface p-4 [&>svg]:mx-auto [&>svg]:h-auto [&>svg]:max-w-full"
        dangerouslySetInnerHTML={{ __html: state.svg }}
      />
    );
  }

  return (
    <div
      data-mermaid-diagram=""
      className="overflow-x-auto rounded-lg border border-border bg-surface p-4"
    >
      {state.status === "error" ? (
        <p className="mb-2 text-xs font-medium text-rose-700 dark:text-rose-300">
          Diagram render error: {state.message}
        </p>
      ) : (
        <p className="mb-2 text-xs text-muted">Rendering diagram…</p>
      )}
      <pre className="font-mono text-xs leading-relaxed text-muted">
        <code>{chart}</code>
      </pre>
    </div>
  );
}
