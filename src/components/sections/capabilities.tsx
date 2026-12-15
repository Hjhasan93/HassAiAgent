"use client";

import { useState } from "react";
import { Section, SectionHeader } from "@/components/layout";
import { Stat } from "@/components/stat";
import { Badge } from "@/components/ui/badge";
import { Card, CardFooter, CardHeader } from "@/components/ui/card";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Icon } from "@/components/ui/icon";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { buttonVariants } from "@/components/ui/button-variants";
import { CAPABILITIES, CAPABILITY_FILTERS, type Capability } from "@/data/content";
import { cn } from "@/lib/utils";

type Filter = (typeof CAPABILITY_FILTERS)[number]["value"];

export function Capabilities() {
  const [filter, setFilter] = useState<Filter>("all");
  const visible = CAPABILITIES.filter((c) => filter === "all" || c.category === filter);

  return (
    <Section id="capabilities" aria-labelledby="capabilities-title">
      <div className="flex flex-col gap-gutter-xl">
        <SectionHeader
          id="capabilities-title"
          title="Core Capabilities"
          description="Every engagement includes full source ownership, automated eval suites, and zero-lock-in deployment on your cloud."
          aside={
            <ToggleGroup
              type="single"
              value={filter}
              onValueChange={(v) => v && setFilter(v as Filter)}
              aria-label="Filter AI capabilities"
            >
              {CAPABILITY_FILTERS.map((f) => (
                <ToggleGroupItem key={f.value} value={f.value}>
                  {f.label}
                </ToggleGroupItem>
              ))}
            </ToggleGroup>
          }
        />

        <div key={filter} className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-2" aria-live="polite">
          {visible.map((c, i) => (
            <CapabilityCard key={c.title} capability={c} style={{ animationDelay: `${i * 40}ms` }} />
          ))}
        </div>
      </div>
    </Section>
  );
}

export function CapabilityCard({ capability: c, style }: { capability: Capability; style?: React.CSSProperties }) {
  const [open, setOpen] = useState(false);
  return (
    <Card as="article" interactive className="animate-surface-in gap-gutter-md" style={style}>
      <CardHeader>
        <div className="flex items-center gap-gutter-sm">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded bg-primary-container">
            <Icon name={c.icon} className="text-primary" />
          </div>
          <div>
            <span className="font-mono text-label-sm uppercase text-secondary">{c.eyebrow}</span>
            <h3 className="font-headline text-title-lg text-on-surface">{c.title}</h3>
          </div>
        </div>
        <Badge variant="success" dot className="shrink-0">
          Production
        </Badge>
      </CardHeader>

      <p className="text-pretty font-body text-body-md text-on-surface-variant">{c.description}</p>

      <dl className="grid grid-cols-3 gap-gutter-sm">
        {c.metrics.map((m) => (
          <Stat key={m.label} value={m.value} label={m.label} />
        ))}
      </dl>

      <ul className="flex flex-wrap gap-gutter-xs" aria-label="Stack">
        {c.stack.map((t) => (
          <li key={t}>
            <Badge variant="tag">{t}</Badge>
          </li>
        ))}
      </ul>

      <Collapsible open={open} onOpenChange={setOpen} className="mt-auto flex flex-col gap-gutter-md">
        <CollapsibleContent>
          <div className="flex gap-gutter-sm rounded border border-outline-variant bg-surface-container-lowest p-3">
            <Icon name="account_tree" className="mt-0.5 text-secondary" />
            <p className="font-body text-body-sm text-on-surface-variant">{c.architecture}</p>
          </div>
        </CollapsibleContent>

        <CardFooter className="mt-0">
          <CollapsibleTrigger
            className={cn(buttonVariants({ variant: "secondary", size: "sm" }), "gap-gutter-xs text-on-primary-container")}
          >
            Architecture details
            <Icon
              name="expand_more"
              className={cn("transition-transform duration-surface-enter ease-surface-enter", open && "rotate-180")}
            />
          </CollapsibleTrigger>
          <span className="inline-flex items-center gap-gutter-xs font-mono text-label-sm uppercase text-on-surface-variant">
            <Icon name="schedule" className="text-outline" />
            {c.timeline}
          </span>
        </CardFooter>
      </Collapsible>
    </Card>
  );
}
