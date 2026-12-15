import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { ENGAGEMENT_PLANS } from "@/data/content";
import { openBillingPortal, startCheckout } from "@/lib/billing/actions";
import { formatMoney } from "@/lib/billing/plans";
import type { Row } from "@/lib/supabase/types";
import { cn } from "@/lib/utils";
import { SubmitButton } from "./submit-button";

type Props = {
  pilotPayment: Row<"payments"> | undefined;
  subscription: Row<"subscriptions"> | undefined;
  hasBillingAccount: boolean;
  focusPlan?: string;
};

const pilotCopy = ENGAGEMENT_PLANS.find((p) => p.id === "pilot")!;
const retainerCopy = ENGAGEMENT_PLANS.find((p) => p.id === "retainer")!;

const SUB_STATUS: Record<string, { label: string; variant: "success" | "primary" | "outline" }> = {
  active: { label: "Active", variant: "success" },
  trialing: { label: "Trialing", variant: "success" },
  past_due: { label: "Payment due", variant: "primary" },
  unpaid: { label: "Unpaid", variant: "primary" },
  incomplete: { label: "Awaiting payment", variant: "outline" },
  canceled: { label: "Canceled", variant: "outline" },
};

const longDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) : null;

export function PlanCards({ pilotPayment, subscription, hasBillingAccount, focusPlan }: Props) {
  const liveSub = subscription && subscription.status !== "canceled" && subscription.status !== "incomplete_expired";
  const subStatus = subscription ? (SUB_STATUS[subscription.status] ?? { label: subscription.status, variant: "outline" as const }) : null;

  return (
    <div className="grid grid-cols-1 gap-gutter-lg lg:grid-cols-2">
      {/* Pilot */}
      <Card className={cn("gap-gutter-md", focusPlan === "pilot" && !pilotPayment && "border-primary ring-1 ring-primary/40")}>
        <PlanHeader icon="rocket_launch" eyebrow="Production pilot" title={pilotCopy.name}>
          {pilotPayment ? (
            <Badge variant="success" dot>
              Reserved
            </Badge>
          ) : (
            <Badge variant="outline">Not started</Badge>
          )}
        </PlanHeader>

        {pilotPayment ? (
          <p className="font-body text-body-md text-on-surface-variant">
            Deposit of <span className="text-on-surface">{formatMoney(pilotPayment.amount, pilotPayment.currency)}</span> paid on{" "}
            {longDate(pilotPayment.created_at)}. Your engineer will send a kickoff invite within one business day.
          </p>
        ) : (
          <p className="font-body text-body-md text-on-surface-variant">
            {pilotCopy.description} <span className="text-on-surface">{pilotCopy.price}</span> {pilotCopy.cadence}.
          </p>
        )}

        <div className="mt-auto flex flex-wrap items-center gap-gutter-sm border-t border-outline-variant pt-gutter-md">
          {pilotPayment ? (
            <span className="inline-flex items-center gap-gutter-xs font-body text-body-sm text-on-surface-variant">
              <Icon name="event_available" className="text-success" />
              Kickoff scheduling in progress
            </span>
          ) : (
            <form action={startCheckout}>
              <input type="hidden" name="plan" value="pilot" />
              <SubmitButton size="lg" pendingLabel="Opening checkout…">
                <Icon name="lock" />
                Pay deposit with Stripe
              </SubmitButton>
            </form>
          )}
        </div>
      </Card>

      {/* Retainer */}
      <Card className={cn("gap-gutter-md", focusPlan === "retainer" && !liveSub && "border-primary ring-1 ring-primary/40")}>
        <PlanHeader icon="autorenew" eyebrow="Support retainer" title={retainerCopy.name}>
          {subStatus ? (
            <Badge variant={subStatus.variant} dot={subStatus.variant === "success"}>
              {subStatus.label}
            </Badge>
          ) : (
            <Badge variant="outline">Not started</Badge>
          )}
        </PlanHeader>

        {liveSub ? (
          <p className="font-body text-body-md text-on-surface-variant">
            {subscription.cancel_at_period_end ? "Ends" : "Renews"} on{" "}
            <span className="text-on-surface">{longDate(subscription.current_period_end) ?? "—"}</span>.
            {subscription.status === "past_due" && " Your last payment failed — update your card to keep support active."}
          </p>
        ) : (
          <p className="font-body text-body-md text-on-surface-variant">
            {retainerCopy.description} <span className="text-on-surface">{retainerCopy.price}</span> {retainerCopy.cadence}.
          </p>
        )}

        <div className="mt-auto flex flex-wrap items-center gap-gutter-sm border-t border-outline-variant pt-gutter-md">
          {!liveSub && (
            <form action={startCheckout}>
              <input type="hidden" name="plan" value="retainer" />
              <SubmitButton size="lg" variant={pilotPayment ? "primary" : "secondary"} pendingLabel="Opening checkout…">
                Start retainer
                <Icon name="arrow_forward" />
              </SubmitButton>
            </form>
          )}
          {hasBillingAccount && (
            <form action={openBillingPortal}>
              <SubmitButton size="lg" variant="subtle" pendingLabel="Opening portal…">
                <Icon name="credit_card" />
                Manage billing
              </SubmitButton>
            </form>
          )}
        </div>
      </Card>
    </div>
  );
}

function PlanHeader({ icon, eyebrow, title, children }: { icon: string; eyebrow: string; title: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-gutter-sm">
      <div className="flex items-center gap-gutter-sm">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded bg-primary-container">
          <Icon name={icon} className="text-primary" />
        </div>
        <div>
          <span className="font-mono text-label-sm uppercase text-secondary">{eyebrow}</span>
          <h2 className="font-headline text-title-lg text-on-surface">{title}</h2>
        </div>
      </div>
      {children}
    </div>
  );
}
