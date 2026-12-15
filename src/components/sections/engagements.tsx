import Link from "next/link";
import { Section, SectionHeader } from "@/components/layout";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button-variants";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { ENGAGEMENT_PLANS } from "@/data/content";
import { cn } from "@/lib/utils";

export function Engagements() {
  return (
    <Section id="engagements" aria-labelledby="engagements-title">
      <div className="flex flex-col gap-gutter-xl">
        <SectionHeader
          id="engagements-title"
          title="Engagement Models"
          description="Transparent, fixed pricing. Reserve a pilot or start a retainer from your client portal — billing is handled securely by Stripe."
        />
        <div className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-2">
          {ENGAGEMENT_PLANS.map((plan) => (
            <Card
              key={plan.id}
              as="article"
              interactive
              className={cn("gap-gutter-lg", plan.highlighted && "border-primary/50 bg-gradient-to-b from-primary-container/40 to-surface-container-low")}
            >
              <div className="flex items-start justify-between gap-gutter-sm">
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-mono text-label-sm uppercase text-secondary">{plan.eyebrow}</span>
                  <h3 className="font-headline text-title-lg text-on-surface">{plan.name}</h3>
                </div>
                {plan.highlighted && <Badge variant="primary">Most clients start here</Badge>}
              </div>

              <div className="flex items-baseline gap-gutter-sm">
                <span className="font-display text-headline-lg tabular-nums text-on-surface">{plan.price}</span>
                <span className="font-body text-body-md text-on-surface-variant">{plan.cadence}</span>
              </div>

              <p className="text-pretty font-body text-body-md text-on-surface-variant">{plan.description}</p>

              <ul className="flex flex-col gap-gutter-sm border-t border-outline-variant pt-gutter-md">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-gutter-sm font-body text-body-md text-on-surface">
                    <Icon name="check_circle" className="mt-[3px] text-success" />
                    {f}
                  </li>
                ))}
              </ul>

              <Link
                href={`/dashboard?plan=${plan.id}`}
                className={cn(buttonVariants({ variant: plan.highlighted ? "primary" : "secondary", size: "lg" }), "group mt-auto w-full")}
              >
                {plan.cta}
                <Icon name="arrow_forward" className="transition-transform duration-state-change group-hover:translate-x-0.5" />
              </Link>
            </Card>
          ))}
        </div>
        <p className="flex items-center gap-gutter-xs font-body text-body-sm text-on-surface-variant">
          <Icon name="lock" className="text-outline" />
          You’ll sign in with a one-time email link, then pay via Stripe Checkout. Cards, ACH and invoices supported.
        </p>
      </div>
    </Section>
  );
}
