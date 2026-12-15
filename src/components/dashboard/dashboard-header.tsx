import { Logo } from "@/components/brand";
import { Container } from "@/components/layout";
import { Icon } from "@/components/ui/icon";
import { signOut } from "@/lib/auth/actions";
import { SubmitButton } from "./submit-button";

export function DashboardHeader({ email }: { email: string }) {
  return (
    <header className="sticky top-0 z-40 border-b border-outline-variant bg-surface/80 backdrop-blur-md">
      <Container className="flex h-16 items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-md">
          <Logo href="/" />
          <span aria-hidden="true" className="hidden h-5 w-px bg-outline-variant sm:block" />
          <span className="hidden font-mono text-label-sm uppercase text-on-surface-variant sm:block">Client portal</span>
        </div>
        <div className="flex items-center gap-gutter-sm">
          <span className="hidden max-w-[240px] truncate font-body text-body-sm text-on-surface-variant md:block">{email}</span>
          <form action={signOut}>
            <SubmitButton variant="ghost" size="sm" pendingLabel="Signing out…">
              <Icon name="logout" />
              Sign out
            </SubmitButton>
          </form>
        </div>
      </Container>
    </header>
  );
}
