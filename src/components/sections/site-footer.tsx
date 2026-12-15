import { LogoMark } from "@/components/brand";
import { Container } from "@/components/layout";

const LINKS = [
  { href: "#overview", label: "Overview" },
  { href: "#capabilities", label: "Capabilities" },
  { href: "#testimonials", label: "Clients" },
  { href: "#signup", label: "Contact" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-outline-variant bg-surface-container-lowest">
      <Container className="flex flex-col items-center justify-between gap-gutter-md py-gutter-lg sm:flex-row">
        <div className="flex items-center gap-gutter-sm">
          <LogoMark className="h-6 w-6 [&_svg]:h-3 [&_svg]:w-3" />
          <span className="font-headline text-title-md text-on-surface">Kestrel AI</span>
          <span className="font-body text-body-sm text-on-surface-variant">© 2026 Kestrel AI Labs, Inc.</span>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap items-center justify-center gap-gutter-lg font-body text-body-sm text-on-surface-variant">
          {LINKS.map((l) => (
            <a key={l.href} href={l.href} className="rounded transition-colors duration-state-change hover:text-on-surface">
              {l.label}
            </a>
          ))}
        </nav>
      </Container>
    </footer>
  );
}
