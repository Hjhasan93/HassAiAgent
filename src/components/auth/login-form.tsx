"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signInWithEmail, type SignInState } from "@/lib/auth/actions";

export function LoginForm({ next, initialError }: { next: string; initialError?: string }) {
  const [state, formAction, pending] = useActionState<SignInState, FormData>(signInWithEmail, { status: "idle" });
  const [email, setEmail] = useState("");
  const [editing, setEditing] = useState(false);

  if (state.status === "sent" && !editing) {
    return (
      <div className="flex animate-surface-in flex-col items-start gap-gutter-md" role="status">
        <span className="flex h-10 w-10 items-center justify-center rounded-md bg-success-container">
          <Icon name="mark_email_read" className="text-title-lg text-on-success-container" />
        </span>
        <h1 className="font-headline text-headline-md text-on-surface">Check your inbox</h1>
        <p className="font-body text-body-md text-on-surface-variant">
          We sent a sign-in link to <span className="text-on-surface">{state.email}</span>. It expires in one hour and works once.
        </p>
        <div className="flex flex-wrap gap-gutter-sm pt-gutter-xs">
          <form action={formAction}>
            <input type="hidden" name="email" value={state.email} />
            <input type="hidden" name="next" value={next} />
            <Button type="submit" variant="secondary" size="sm" disabled={pending}>
              <Icon name="refresh" />
              {pending ? "Resending…" : "Resend link"}
            </Button>
          </form>
          <Button variant="ghost" size="sm" onClick={() => setEditing(true)}>
            Use a different email
          </Button>
        </div>
      </div>
    );
  }

  const error = state.status === "error" ? state.message : initialError;

  return (
    <form action={(fd) => { setEditing(false); formAction(fd); }} className="flex flex-col gap-gutter-lg">
      <div className="flex flex-col gap-gutter-sm">
        <span className="font-mono text-label-sm text-secondary">CLIENT PORTAL</span>
        <h1 className="font-headline text-headline-md text-on-surface">Sign in to Kestrel</h1>
        <p className="font-body text-body-md text-on-surface-variant">
          No password needed — we’ll email you a secure one-time link. New here? The same link creates your account.
        </p>
      </div>

      <input type="hidden" name="next" value={next} />
      <div className="flex flex-col gap-gutter-xs">
        <Label htmlFor="login-email">Work email</Label>
        <Input
          id="login-email"
          name="email"
          type="email"
          icon="mail"
          required
          autoFocus
          autoComplete="email"
          placeholder="alex@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          invalid={Boolean(error)}
          aria-describedby={error ? "login-error" : undefined}
          disabled={pending}
        />
      </div>

      {error && (
        <p id="login-error" role="alert" className="flex items-center gap-gutter-sm rounded border border-error/30 bg-error/10 px-3 py-2 font-body text-body-sm text-error">
          <Icon name="error" />
          {error}
        </p>
      )}

      <Button type="submit" size="lg" disabled={pending} className="w-full">
        {pending ? (
          <>
            <Icon name="progress_activity" className="animate-spin" />
            Sending link…
          </>
        ) : (
          <>
            Email me a sign-in link
            <Icon name="arrow_forward" />
          </>
        )}
      </Button>

      <p className="font-body text-body-sm text-on-surface-variant">
        By continuing you agree to receive transactional emails about your account and engagements.
      </p>
    </form>
  );
}
