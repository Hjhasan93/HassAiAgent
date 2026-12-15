import { Section } from "@/components/layout";
import { Icon } from "@/components/ui/icon";
import { SCOPING_DELIVERABLES } from "@/data/content";
import { ScopingForm } from "./scoping-form";

export function Scoping() {
  return (
    <Section id="signup" aria-labelledby="signup-title">
      <div className="surface-edge rounded-lg border border-outline-variant bg-surface-container-low p-gutter-lg md:p-gutter-xl">
        <div className="grid grid-cols-1 items-start gap-gutter-xl lg:grid-cols-12">
          <div className="flex flex-col gap-gutter-lg lg:col-span-5">
            <div className="flex flex-col gap-gutter-sm">
              <span className="font-mono text-label-sm text-secondary">TECHNICAL SCOPING</span>
              <h2 id="signup-title" className="text-balance font-headline text-headline-lg-mobile text-on-surface md:text-headline-lg">
                Ready to ship production AI?
              </h2>
              <p className="text-pretty font-body text-body-md text-on-surface-variant">
                Share your workflow bottleneck. Within 24 hours, a principal AI engineer will reply with a concrete architecture
                brief and fixed-scope pilot plan.
              </p>
            </div>
            <ul className="flex flex-col gap-gutter-md">
              {SCOPING_DELIVERABLES.map((d) => (
                <li key={d} className="flex items-center gap-gutter-sm font-body text-body-md text-on-surface">
                  <Icon name="check_circle" className="text-success" />
                  {d}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-lg border border-outline-variant bg-surface-container p-gutter-lg lg:col-span-7">
            <ScopingForm />
          </div>
        </div>
      </div>
    </Section>
  );
}
