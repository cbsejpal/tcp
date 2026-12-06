import Link from "next/link";
import { brand, footerLinks, license } from "@/site.config";

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-border bg-surface">
      <div className="mx-auto flex max-w-3xl flex-col gap-3 px-6 py-8 text-sm text-muted sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <p>
            © {year} {brand.name}. {license.content.label}. Code snippets{" "}
            <a href={license.code.href} className="text-accent hover:underline" rel="license">
              {license.code.label}
            </a>
            .
          </p>
          <p>Views are my own and do not represent any current or past employer.</p>
        </div>
        <ul className="flex shrink-0 gap-4">
          {footerLinks.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="font-medium text-foreground hover:text-accent">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
