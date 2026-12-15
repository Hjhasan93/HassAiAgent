import { Section, SectionHeader } from "@/components/layout";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { TESTIMONIALS, type Testimonial } from "@/data/content";

export function Testimonials() {
  return (
    <Section id="testimonials" aria-labelledby="testimonials-title">
      <div className="flex flex-col gap-gutter-xl">
        <SectionHeader
          id="testimonials-title"
          title="Client Outcomes"
          description="Engineering and operations leaders who replaced brittle prototypes with Kestrel production systems."
        />
        <div className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <TestimonialCard key={t.name} testimonial={t} />
          ))}
        </div>
      </div>
    </Section>
  );
}

const initials = (name: string) => name.split(" ").map((p) => p[0]).join("").slice(0, 2);

export function TestimonialCard({ testimonial: t }: { testimonial: Testimonial }) {
  return (
    <Card as="article" interactive className="h-full justify-between gap-gutter-lg">
      <figure className="flex flex-1 flex-col gap-gutter-lg">
        <div className="flex items-center justify-between gap-gutter-sm">
          <Badge variant="primary">{t.outcome}</Badge>
          <Icon name="format_quote" filled className="text-headline-md text-primary-container" />
        </div>
        <blockquote className="flex-1 text-pretty font-body text-body-md text-on-surface">“{t.quote}”</blockquote>
        <figcaption className="flex items-center gap-gutter-md border-t border-outline-variant pt-gutter-md">
          <Avatar>
            <AvatarImage src={t.avatar} alt="" loading="lazy" />
            <AvatarFallback>{initials(t.name)}</AvatarFallback>
          </Avatar>
          <div>
            <div className="font-headline text-title-md text-on-surface">{t.name}</div>
            <div className="font-body text-body-sm text-on-surface-variant">{t.role}</div>
          </div>
        </figcaption>
      </figure>
    </Card>
  );
}
