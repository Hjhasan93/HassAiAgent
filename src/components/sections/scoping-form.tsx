"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { SCOPE_OPTIONS } from "@/data/content";
import { submitScopingRequest, type ScopingState } from "@/lib/scoping/actions";
import { fieldErrors, scopingSchema, type ScopingFieldErrors } from "@/lib/scoping/schema";
import type { FocusArea } from "@/lib/supabase/types";

type Field = "email" | "company";

export function ScopingForm() {
  const [state, formAction, pending] = useActionState<ScopingState, FormData>(submitScopingRequest, { status: "idle" });
  const [focusArea, setFocusArea] = useState<FocusArea>(SCOPE_OPTIONS[0].value);
  const [values, setValues] = useState({ email: "", company: "" });
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
  const [dismissed, setDismissed] = useState(false);
  const refs = { email: useRef<HTMLInputElement>(null), company: useRef<HTMLInputElement>(null) };
  const confirmationRef = useRef<HTMLHeadingElement>(null);

  // Instant client-side feedback; the server re-validates authoritatively.
  const local = scopingSchema.safeParse({ ...values, focusArea });
  const clientErrors: ScopingFieldErrors = local.success ? {} : fieldErrors(local.error);
  const serverErrors = state.status === "error" ? (state.fieldErrors ?? {}) : {};
  const errorFor = (f: Field) => (touched[f] ? (clientErrors[f] ?? serverErrors[f]) : undefined);

  const succeeded = state.status === "success" && !dismissed;

  useEffect(() => {
    if (succeeded) confirmationRef.current?.focus();
  }, [succeeded]);

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    setTouched({ email: true, company: true });
    const firstInvalid = (["email", "company"] as const).find((f) => clientErrors[f]);
    if (firstInvalid) {
      e.preventDefault();
      refs[firstInvalid].current?.focus();
      return;
    }
    setDismissed(false);
  };

  const reset = () => {
    setValues({ email: "", company: "" });
    setTouched({});
    setDismissed(true);
  };

  if (succeeded) {
    const { data } = state;
    return (
      <div className="flex animate-surface-in flex-col gap-gutter-md py-gutter-md" role="status">
        <Badge variant="success" size="md" className="self-start">
          <Icon name="check_circle" filled />
          Scoping request logged
        </Badge>
        <h3 ref={confirmationRef} tabIndex={-1} className="font-headline text-title-lg text-on-surface focus:outline-none">
          Architecture brief queued.
        </h3>
        <p className="font-body text-body-md text-on-surface-variant">
          We received your <span className="text-on-surface">{data.focusArea}</span> inquiry for{" "}
          <span className="text-on-surface">{data.company}</span>. A confirmation is on its way to{" "}
          <span className="text-on-surface">{data.email}</span>, and a principal engineer will send a technical brief within 24
          hours.
        </p>
        <Button variant="subtle" className="self-start text-on-surface" onClick={reset}>
          Submit another request
        </Button>
      </div>
    );
  }

  return (
    <form noValidate action={formAction} onSubmit={onSubmit} className="flex flex-col gap-gutter-lg">
      <fieldset className="flex flex-col gap-gutter-sm" disabled={pending}>
        <legend className="mb-gutter-sm font-label text-label-md text-on-surface">Primary focus area</legend>
        <input type="hidden" name="focusArea" value={focusArea} />
        <ToggleGroup type="single" value={focusArea} onValueChange={(v) => v && setFocusArea(v as FocusArea)} aria-label="Focus area">
          {SCOPE_OPTIONS.map((o) => (
            <ToggleGroupItem key={o.value} value={o.value}>
              <Icon name={o.icon} className="text-[14px]" />
              {o.value}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </fieldset>

      {/* Honeypot — hidden from people and assistive tech, tempting to bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid grid-cols-1 gap-gutter-md sm:grid-cols-2">
        {(
          [
            { name: "email", label: "Work email", icon: "mail", type: "email", placeholder: "alex@company.com", autoComplete: "email" },
            { name: "company", label: "Company or team", icon: undefined, type: "text", placeholder: "e.g. Meridian Health", autoComplete: "organization" },
          ] as const
        ).map((f) => {
          const error = errorFor(f.name);
          const errorId = `signup-${f.name}-error`;
          return (
            <div key={f.name} className="flex flex-col gap-gutter-xs">
              <Label htmlFor={`signup-${f.name}`}>{f.label}</Label>
              <Input
                ref={refs[f.name]}
                id={`signup-${f.name}`}
                name={f.name}
                type={f.type}
                icon={f.icon}
                autoComplete={f.autoComplete}
                placeholder={f.placeholder}
                value={values[f.name]}
                disabled={pending}
                onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.value }))}
                onBlur={() => setTouched((t) => ({ ...t, [f.name]: true }))}
                invalid={Boolean(error)}
                aria-describedby={error ? errorId : undefined}
              />
              <p id={errorId} aria-live="polite" className="flex min-h-[20px] items-center gap-gutter-xs font-body text-body-sm text-error">
                {error && (
                  <>
                    <Icon name="error" className="text-[14px]" />
                    {error}
                  </>
                )}
              </p>
            </div>
          );
        })}
      </div>

      {state.status === "error" && state.message && (
        <p role="alert" className="flex items-center gap-gutter-sm rounded border border-error/30 bg-error/10 px-3 py-2 font-body text-body-sm text-error">
          <Icon name="error" />
          {state.message}
        </p>
      )}

      <div className="flex flex-col justify-between gap-gutter-md pt-gutter-xs sm:flex-row sm:items-center">
        <span className="font-body text-body-sm text-on-surface-variant">No sales fluff. Direct response from an engineer.</span>
        <Button type="submit" size="lg" className="px-6" disabled={pending}>
          {pending ? (
            <>
              <Icon name="progress_activity" className="animate-spin" />
              Sending…
            </>
          ) : (
            "Request Technical Scoping"
          )}
        </Button>
      </div>
    </form>
  );
}
