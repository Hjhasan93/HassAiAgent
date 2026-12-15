"use client";

import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Logo } from "@/components/brand";
import { Container } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { NAV_ITEMS } from "@/data/content";
import { useAuthStatus } from "@/hooks/use-auth-status";
import { useScrollSpy } from "@/hooks/use-scroll-spy";
import { cn } from "@/lib/utils";

const SECTION_IDS = NAV_ITEMS.map((n) => n.id);

export function SiteHeader() {
  const active = useScrollSpy(SECTION_IDS);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const auth = useAuthStatus();
  const account = auth === "signed-in" ? { href: "/dashboard", label: "Dashboard" } : { href: "/login", label: "Sign in" };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    const onResize = () => window.innerWidth >= 768 && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [menuOpen]);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full border-b transition-[background-color,border-color] duration-surface-enter ease-surface-enter",
        scrolled || menuOpen
          ? "border-outline-variant bg-surface/85 backdrop-blur-md supports-[backdrop-filter]:bg-surface/70"
          : "border-transparent bg-transparent",
      )}
    >
      <Container className="flex h-16 items-center justify-between gap-gutter-md">
        <Logo />
        <PillNav active={active} />
        <div className="flex shrink-0 items-center gap-gutter-sm">
          <Button
            asChild
            variant="ghost"
            size="md"
            className={cn("hidden transition-opacity duration-surface-enter sm:inline-flex", auth === "loading" && "opacity-0")}
          >
            <Link href={account.href}>{account.label}</Link>
          </Button>
          <Button asChild size="md" className="hidden sm:inline-flex">
            <a href="#signup">Book a Call</a>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((o) => !o)}
          >
            <Icon name={menuOpen ? "close" : "menu"} className="text-title-lg" />
          </Button>
        </div>
      </Container>

      {menuOpen && (
        <nav id="mobile-nav" aria-label="Mobile navigation" className="animate-surface-in border-t border-outline-variant md:hidden">
          <Container className="flex flex-col gap-gutter-xs py-gutter-md">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={() => setMenuOpen(false)}
                aria-current={active === item.id ? "true" : undefined}
                className={cn(
                  "flex items-center justify-between rounded px-3 py-2.5 font-label text-label-lg transition-colors duration-state-change",
                  active === item.id
                    ? "bg-primary-container text-on-primary-container"
                    : "text-on-surface-variant hover:bg-surface-container hover:text-on-surface",
                )}
              >
                {item.label}
                <Icon name="arrow_forward" className="text-on-surface-variant" />
              </a>
            ))}
            <Button asChild variant="secondary" size="lg" className="mt-gutter-sm sm:hidden">
              <Link href={account.href} onClick={() => setMenuOpen(false)}>
                {account.label}
              </Link>
            </Button>
            <Button asChild size="lg" className="sm:hidden">
              <a href="#signup" onClick={() => setMenuOpen(false)}>
                Book a Call
              </a>
            </Button>
          </Container>
        </nav>
      )}
    </header>
  );
}

/** Floating pill nav with a sliding active indicator. */
function PillNav({ active }: { active: string }) {
  const listRef = useRef<HTMLDivElement>(null);
  const [indicator, setIndicator] = useState<{ x: number; w: number } | null>(null);

  useLayoutEffect(() => {
    const measure = () => {
      const el = listRef.current?.querySelector<HTMLElement>(`[data-nav="${active}"]`);
      if (el) setIndicator({ x: el.offsetLeft, w: el.offsetWidth });
    };
    measure();
    document.fonts?.ready.then(measure);
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [active]);

  return (
    <nav aria-label="Primary navigation" className="hidden md:block">
      <div
        ref={listRef}
        className="surface-edge relative flex items-center gap-gutter-xs rounded-full border border-outline-variant bg-surface-container-low/90 p-1"
      >
        {indicator && (
          <span
            aria-hidden="true"
            className="absolute left-0 top-1 h-[calc(100%-8px)] rounded-full bg-primary shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] transition-[transform,width] duration-surface-enter ease-surface-enter"
            style={{ width: indicator.w, transform: `translateX(${indicator.x}px)` }}
          />
        )}
        {NAV_ITEMS.map((item) => (
          <a
            key={item.id}
            data-nav={item.id}
            href={`#${item.id}`}
            aria-current={active === item.id ? "true" : undefined}
            className={cn(
              "relative z-10 rounded-full px-3.5 py-1.5 font-label text-label-md transition-colors duration-state-change",
              active === item.id ? "text-on-primary" : "text-on-surface-variant hover:text-on-surface",
            )}
          >
            {item.label}
          </a>
        ))}
      </div>
    </nav>
  );
}
