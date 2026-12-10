import type { Metadata } from "next";
import { NotFoundContent } from "@/components/NotFoundContent";

export const metadata: Metadata = { title: "Page not found" };

/**
 * Root 404: handles every unmatched URL. It renders inside the root layout
 * only (no site header or footer), so it provides its own <main>.
 */
export default function RootNotFound() {
  return (
    <main className="flex-1">
      <NotFoundContent />
    </main>
  );
}
