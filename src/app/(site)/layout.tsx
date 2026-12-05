import Link from "next/link";
import { brand } from "@/site.config";

/** Minimal brand bar for public pages. Full Header/Footer/MobileNav arrive in M4. */
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <div className="h-1 bg-gradient-to-r from-brand via-brand to-highlight" />
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-4">
          <Link href="/" className="text-lg font-semibold tracking-tight">
            <span className="text-accent">The Cloud</span>{" "}
            <span className="text-highlight">Pundit</span>
          </Link>
          <Link href="/blog" className="text-sm font-medium text-muted hover:text-accent">
            Blog
          </Link>
        </div>
        <p className="sr-only">{brand.tagline}</p>
      </header>
      {children}
    </>
  );
}
