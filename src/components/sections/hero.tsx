"use client";

import { useState } from "react";
import { Container } from "@/components/layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { HERO_FACTS, PIPELINE_STAGES } from "@/data/content";
import { PipelineConsole } from "./pipeline-console";

export function Hero() {
  const [stage, setStage] = useState(0);
  const advance = () => setStage((s) => (s + 1) % PIPELINE_STAGES.length);

  return (
    <section id="overview" aria-labelledby="hero-title" className="relative">
      <div aria-hidden="true" className="hero-glow pointer-events-none absolute inset-x-0 -top-16 h-[640px]" />
      <Container className="relative pb-16 pt-12 md:pb-section md:pt-20">
        <div className="grid grid-cols-1 items-center gap-gutter-xl lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col items-start gap-gutter-lg lg:col-span-6">
            <Badge variant="success" size="md" dot className="border border-outline-variant">
              Accepting Q1 2027 AI builds
            </Badge>

            <h1 id="hero-title" className="text-balance font-display text-display-lg-mobile text-on-surface md:text-display-lg">
              Production AI systems that ship in{" "}
              <span className="bg-gradient-to-r from-primary to-on-primary-container bg-clip-text text-transparent">weeks</span>,
              not quarters.
            </h1>

            <p className="max-w-prose text-pretty font-body text-body-lg text-on-surface-variant">
              We architect, fine-tune, and deploy deterministic autonomous agents and enterprise RAG pipelines with automated
              evaluation harnesses built in from day one.
            </p>

            <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-xs">
              <Button asChild size="lg" className="group">
                <a href="#signup">
                  <Icon name="calendar_today" />
                  Book a Discovery Call
                </a>
              </Button>
              <Button variant="secondary" size="lg" className="group" onClick={advance} aria-controls="pipeline-console">
                Step Live Pipeline
                <Icon name="arrow_forward" className="transition-transform duration-state-change group-hover:translate-x-0.5" />
              </Button>
            </div>

            <ul className="flex flex-wrap items-center gap-x-gutter-lg gap-y-gutter-sm pt-gutter-sm font-body text-body-sm text-on-surface-variant">
              {HERO_FACTS.map((f) => (
                <li key={f.label} className="inline-flex items-center gap-gutter-xs tabular-nums">
                  <Icon name={f.icon} className="text-primary" />
                  {f.label}
                </li>
              ))}
            </ul>
          </div>

          <div id="pipeline-console" className="lg:col-span-6">
            <PipelineConsole stage={stage} onStageChange={setStage} />
          </div>
        </div>
      </Container>
    </section>
  );
}
