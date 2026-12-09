import Link from "next/link";
import { MobileNav } from "@/components/MobileNav";
import { SiteFooter } from "@/components/SiteFooter";
import { brand, navLinks } from "@/site.config";

/** Public site shell with skip link, single main landmark, and footer. */
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-background focus:shadow-md focus:outline-2 focus:outline-offset-2 focus:outline-highlight"
      >
        Skip to content
      </a>
      <div
        aria-hidden="true"
        className="h-1 bg-gradient-to-r from-brand via-brand to-highlight"
      />
      <header className="relative border-b border-border bg-surface">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-6 py-4">
          <Link href="/" className="text-lg font-semibold tracking-tight">
            <span className="text-accent">The Cloud</span>{" "}
            <span className="text-highlight">Pundit</span>
          </Link>
          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex items-center gap-5 text-sm font-medium">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-muted hover:text-accent">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <MobileNav links={navLinks} />
        </div>
        <p className="sr-only">{brand.tagline}</p>
      </header>
      <main
        id="main-content"
        tabIndex={-1}
        className="flex-1 focus:outline-none"
      >
        {children}
      </main>
      <SiteFooter />
    </>
  );
}
