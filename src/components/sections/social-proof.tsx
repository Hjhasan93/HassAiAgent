import { Container } from "@/components/layout";
import { Reveal } from "@/components/reveal";
import { Card } from "@/components/ui/card";
import { Stat } from "@/components/stat";
import { CLIENT_LOGOS, HEADLINE_METRICS } from "@/data/content";

const MARKS: Record<(typeof CLIENT_LOGOS)[number]["mark"], React.ReactElement> = {
  squares: (
    <>
      <rect x="2" y="2" width="5" height="5" rx="1" />
      <rect x="9" y="9" width="5" height="5" rx="1" />
      <rect x="9" y="2" width="5" height="5" rx="1" opacity="0.4" />
    </>
  ),
  triangle: <polygon points="8,1 15,14 1,14" />,
  circle: <circle cx="8" cy="8" r="6" />,
  hex: <path d="M8 1L14 5V11L8 15L2 11V5L8 1Z" />,
  pill: <rect x="2" y="6" width="12" height="4" rx="2" />,
};

export function SocialProof() {
  return (
    <section id="social-proof" aria-label="Results">
      <Container className="border-t border-outline-variant py-12">
        <Reveal className="flex flex-col gap-gutter-xl">
        <div className="flex flex-col justify-between gap-gutter-md lg:flex-row lg:items-center">
          <span className="font-mono text-label-sm text-on-surface-variant">TRUSTED BY PRODUCT &amp; INFRASTRUCTURE TEAMS</span>
          <ul className="flex flex-wrap items-center gap-x-gutter-xl gap-y-gutter-md">
            {CLIENT_LOGOS.map((logo) => (
              <li
                key={logo.name}
                className="inline-flex items-center gap-gutter-xs font-headline text-title-md text-on-surface-variant opacity-80 transition-[opacity,color] duration-state-change hover:text-on-surface hover:opacity-100"
              >
                <svg className="h-4 w-4 text-primary" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                  {MARKS[logo.mark]}
                </svg>
                {logo.name}
              </li>
            ))}
          </ul>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-3">
          {HEADLINE_METRICS.map((m) => (
            <Card key={m.value} interactive>
              <Stat size="lg" value={m.value} label={m.label} />
            </Card>
          ))}
        </div>
        </Reveal>
      </Container>
    </section>
  );
}
