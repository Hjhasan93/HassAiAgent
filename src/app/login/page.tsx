import type { Metadata } from "next";
import { AuthShell } from "@/components/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { safeNextPath } from "@/lib/site-url";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

const ERRORS: Record<string, string> = {
  "link-expired": "That sign-in link has expired or was already used. Request a new one below.",
};

export default async function LoginPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  return (
    <AuthShell>
      <div className="surface-edge w-full max-w-md rounded-lg border border-outline-variant bg-surface-container-low p-gutter-lg shadow-[0_24px_64px_-24px_rgba(0,0,0,0.7)] sm:p-gutter-xl">
        <LoginForm next={safeNextPath(params.next)} initialError={params.error ? ERRORS[params.error] : undefined} />
      </div>
    </AuthShell>
  );
}
