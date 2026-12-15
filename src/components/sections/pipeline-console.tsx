"use client";

import { Fragment, useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PIPELINE_STAGES } from "@/data/content";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { cn } from "@/lib/utils";

const LINE_STAGGER_MS = 90;

type Props = { stage: number; onStageChange: (index: number) => void };

const pad = (n: number) => String(n).padStart(2, "0");

/** Interactive 4-stage pipeline sandbox: tabs, live topology, streamed runtime trace. */
export function PipelineConsole({ stage, onStageChange }: Props) {
  const total = PIPELINE_STAGES.length;
  const data = PIPELINE_STAGES[stage];
  const go = (i: number) => onStageChange((i + total) % total);

  const lines = [`$ ${data.command}`, ...data.trace.map((l) => `> ${l}`)];

  // Status flips to 200 OK once the last trace line has faded in.
  const reduced = useReducedMotion();
  const [done, setDone] = useState(true);
  useEffect(() => {
    if (reduced) return setDone(true);
    setDone(false);
    const t = window.setTimeout(() => setDone(true), lines.length * LINE_STAGGER_MS + 220);
    return () => window.clearTimeout(t);
  }, [stage, reduced, lines.length]);

  return (
    <div className="surface-edge relative flex flex-col gap-gutter-md rounded-lg border border-outline-variant bg-surface-container-low p-gutter-md shadow-[0_24px_64px_-24px_rgba(0,0,0,0.7)] sm:p-gutter-lg">
      {/* Header */}
      <div className="flex items-center justify-between gap-gutter-sm border-b border-outline-variant pb-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <div className="flex h-8 w-8 items-center justify-center rounded bg-primary-container">
            <Icon name="hub" className="text-primary" />
          </div>
          <div>
            <h2 className="font-headline text-title-md text-on-surface">Kestrel Agent Runtime</h2>
            <p className="font-mono text-label-sm tabular-nums text-on-surface-variant">P95 LATENCY: 184 MS</p>
          </div>
        </div>
        <Badge variant="success" dot>
          Trace live
        </Badge>
      </div>

      {/* Stage tabs (Radix: roving focus + arrow-key navigation built in) */}
      <Tabs value={String(stage)} onValueChange={(v) => go(Number(v))} activationMode="automatic">
        <TabsList aria-label="AI pipeline stages" className="grid-cols-2 sm:grid-cols-4">
          {PIPELINE_STAGES.map((s, i) => (
            <TabsTrigger key={s.tab} value={String(i)}>
              {pad(i + 1)} {s.tab}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {/* Topology + trace */}
      <div className="grid grid-cols-1 gap-gutter-md rounded-md border border-outline-variant bg-surface-container-lowest p-gutter-md md:grid-cols-12">
        <div className="flex flex-col gap-gutter-md border-b border-outline-variant pb-gutter-md md:col-span-5 md:border-b-0 md:border-r md:pb-0 md:pr-gutter-md">
          <div className="flex items-center justify-between">
            <span className="font-mono text-label-sm text-secondary">TOPOLOGY</span>
            <span className="font-mono text-label-sm tabular-nums text-on-surface-variant">
              STEP {stage + 1} / {total}
            </span>
          </div>

          <ol className="flex flex-col" aria-label="Pipeline topology">
            {PIPELINE_STAGES.map((s, i) => {
              const lit = i <= stage;
              const current = i === stage;
              return (
                <Fragment key={s.tab}>
                  {i > 0 && (
                    <li aria-hidden="true" className="ml-[19px] h-3 w-px overflow-hidden bg-outline-variant">
                      <span
                        className={cn(
                          "block h-full w-full origin-top bg-primary transition-transform duration-surface-enter ease-surface-enter",
                          lit ? "scale-y-100" : "scale-y-0",
                        )}
                      />
                    </li>
                  )}
                  <li>
                    <button
                      type="button"
                      onClick={() => go(i)}
                      aria-current={current ? "step" : undefined}
                      className={cn(
                        "flex w-full items-center gap-gutter-sm rounded border p-2 text-left transition-[background-color,border-color,box-shadow] duration-state-change ease-state-change",
                        lit
                          ? "border-primary/60 bg-primary-container"
                          : "border-outline-variant bg-surface-container hover:border-surface-container-highest",
                        current && "border-primary shadow-[0_0_0_3px_rgba(77,142,255,0.15)]",
                      )}
                    >
                      <Icon name={s.node.icon} filled={current} className={lit ? "text-primary" : "text-on-surface-variant"} />
                      <span className={cn("min-w-0 flex-1 truncate font-mono text-label-sm", lit ? "text-on-primary-container" : "text-on-surface-variant")}>
                        {s.node.label}
                      </span>
                      {lit && !current && <Icon name="check" className="text-success" />}
                      {current && (
                        <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
                      )}
                    </button>
                  </li>
                </Fragment>
              );
            })}
          </ol>
        </div>

        <div className="flex min-w-0 flex-col gap-gutter-sm md:col-span-7">
          <div className="flex items-center justify-between">
            <span className="font-mono text-label-sm text-on-surface-variant">RUNTIME TRACE</span>
            <span className={cn("font-mono text-label-sm transition-colors duration-state-change", done ? "text-success" : "text-tertiary")}>
              {done ? "200 OK" : "RUNNING…"}
            </span>
          </div>
          <Terminal key={stage} lines={lines} />
          <div className="flex gap-1" aria-hidden="true">
            {PIPELINE_STAGES.map((s, i) => (
              <span
                key={s.tab}
                className={cn(
                  "h-1 flex-1 rounded-full transition-colors duration-surface-enter",
                  i <= stage ? "bg-primary" : "bg-surface-container-high",
                )}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Description + step controls */}
      <div className="flex flex-col justify-between gap-gutter-md sm:flex-row sm:items-center">
        <p key={stage} aria-live="polite" className="animate-surface-in text-pretty font-body text-body-sm text-on-surface-variant">
          {data.description}
        </p>
        <div className="flex shrink-0 items-center gap-gutter-sm">
          <Button variant="secondary" size="sm" onClick={() => go(stage - 1)} aria-label="Previous stage">
            <Icon name="arrow_back" />
            Back
          </Button>
          <Button size="sm" onClick={() => go(stage + 1)}>
            {stage === total - 1 ? "Restart" : "Next stage"}
            <Icon name={stage === total - 1 ? "replay" : "arrow_forward"} />
          </Button>
        </div>
      </div>
    </div>
  );
}

/** Each trace line fades in on a short stagger — all lines are in the DOM, so height never shifts. */
function Terminal({ lines }: { lines: string[] }) {
  return (
    <pre
      aria-label="Runtime trace output"
      className="flex-1 overflow-x-auto whitespace-pre-wrap rounded border border-outline-variant bg-surface-container-low p-3 font-mono text-mono-md text-on-surface"
    >
      {lines.map((line, i) => {
        const isCmd = line.startsWith("$");
        return (
          <div key={i} className="animate-surface-in" style={{ animationDelay: `${i * LINE_STAGGER_MS}ms` }}>
            <span className={isCmd ? "text-primary" : "text-outline"}>{line.slice(0, 1)}</span>
            <span className={isCmd ? "text-on-surface" : "text-on-surface-variant"}>{line.slice(1)}</span>
          </div>
        );
      })}
    </pre>
  );
}
