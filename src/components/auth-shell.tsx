import { Logo } from "@/components/brand";

/** Centered shell for focused flows (sign-in). */
export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="starfield-bg relative flex min-h-screen flex-col">
      <div aria-hidden="true" className="hero-glow pointer-events-none absolute inset-0" />
      <header className="relative mx-auto flex h-16 w-full max-w-7xl items-center px-gutter-lg md:px-page-margin">
        <Logo />
      </header>
      <main className="relative flex flex-1 items-center justify-center px-gutter-lg pb-section">{children}</main>
    </div>
  );
}
