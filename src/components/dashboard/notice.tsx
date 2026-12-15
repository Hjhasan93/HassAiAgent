import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

type Tone = "success" | "info" | "warning";

const TONES: Record<Tone, { icon: string; className: string }> = {
  success: { icon: "check_circle", className: "border-success/30 bg-success-container text-on-success-container" },
  info: { icon: "info", className: "border-primary/30 bg-primary-container text-on-primary-container" },
  warning: { icon: "warning", className: "border-tertiary/30 bg-tertiary/10 text-tertiary" },
};

export type NoticeContent = { tone: Tone; title: string; body?: string };

/** Maps redirect query params (?checkout=…, ?notice=…) to a banner. */
export function noticeFromParams(params: Record<string, string | undefined>): NoticeContent | null {
  if (params.checkout === "success")
    return {
      tone: "success",
      title: "Payment received — thank you.",
      body: "A confirmation email is on its way. Your engagement details are below.",
    };
  if (params.checkout === "canceled")
    return { tone: "info", title: "Checkout canceled.", body: "No charge was made. You can pick up where you left off any time." };

  switch (params.notice) {
    case "pilot-already-paid":
      return { tone: "info", title: "Your pilot deposit is already paid.", body: "There’s nothing more to pay — we’ll be in touch about kickoff." };
    case "retainer-exists":
      return { tone: "info", title: "You already have a retainer.", body: "Use “Manage billing” to change or cancel it." };
    case "no-billing-account":
      return { tone: "warning", title: "No billing account yet.", body: "Make your first payment to create one." };
    case "invalid-plan":
      return { tone: "warning", title: "That plan isn’t available." };
    default:
      return null;
  }
}

export function Notice({ tone, title, body }: NoticeContent) {
  const t = TONES[tone];
  return (
    <div role="status" className={cn("flex animate-surface-in items-start gap-gutter-sm rounded-md border px-gutter-md py-3", t.className)}>
      <Icon name={t.icon} filled className="mt-0.5" />
      <div className="flex flex-col">
        <span className="font-label text-label-lg">{title}</span>
        {body && <span className="font-body text-body-sm opacity-90">{body}</span>}
      </div>
    </div>
  );
}
