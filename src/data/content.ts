import type { FocusArea } from "@/lib/supabase/types";

/** All page copy lives here so sections stay presentational and reusable. */

export const NAV_ITEMS = [
  { id: "overview", label: "Overview" },
  { id: "social-proof", label: "Results" },
  { id: "capabilities", label: "Capabilities" },
  { id: "testimonials", label: "Clients" },
  { id: "signup", label: "Scope Project" },
] as const;

export type PipelineStage = {
  tab: string;
  node: { label: string; icon: string };
  command: string;
  trace: string[];
  description: string;
};

export const PIPELINE_STAGES: PipelineStage[] = [
  {
    tab: "Ingest",
    node: { label: "Document Stream", icon: "description" },
    command: "kestrel-ingest --stream enterprise_docs",
    trace: ["chunked 412 pages -> 1,840 vectors", "redacted 19 PII tokens at edge", "status: indexed in 64ms"],
    description:
      "Incoming PDFs, Slack threads, and SQL rows are chunked, stripped of PII, and indexed with row-level permissions.",
  },
  {
    tab: "Reason",
    node: { label: "Tool Orchestrator", icon: "memory" },
    command: "kestrel-reason --planner=tool_v3",
    trace: [
      "retrieved 6 high-recall citations (score >= 0.89)",
      "invoked tool: billing_ledger.lookup(acct_948)",
      "draft plan verified in 78ms",
    ],
    description:
      "The orchestrator pairs hybrid retrieval with deterministic tool calls, grounding every reasoning step in live enterprise state.",
  },
  {
    tab: "Verify",
    node: { label: "Schema Guardrail", icon: "shield_lock" },
    command: "kestrel-verify --schema=ClaimDecisionV2",
    trace: ["citation_grounding: 100% (3/3 claims)", "pii_leak_scan: 0 violations", "schema_valid: true (14ms)"],
    description: "Every response passes through a strict JSON schema validator and citation check before leaving your VPC.",
  },
  {
    tab: "Deploy",
    node: { label: "Canary Rollout", icon: "rocket_launch" },
    command: "kestrel-deploy --env=prod-us-west",
    trace: [
      "canary_eval_suite: 1,240/1,240 passed",
      "p95_latency: 184ms | cost_per_run: $0.0041",
      "rollout: 100% traffic active",
    ],
    description:
      "Continuous evaluation gates and OpenTelemetry traces ship to your cloud with full source-code ownership.",
  },
];

export const HERO_FACTS = [
  { icon: "location_on", label: "San Francisco & Remote" },
  { icon: "deployed_code", label: "38+ models in production" },
  { icon: "verified_user", label: "SOC 2 Type II ready" },
];

export const CLIENT_LOGOS = [
  { name: "Meridian Health", mark: "squares" },
  { name: "Northstar Logistics", mark: "triangle" },
  { name: "Vantage FinTech", mark: "circle" },
  { name: "Apex Legal", mark: "hex" },
  { name: "Helios Energy", mark: "pill" },
] as const;

export const HEADLINE_METRICS = [
  { value: "38+", label: "Production AI systems shipped and actively monitored" },
  { value: "99.4%", label: "Mean citation grounding and schema eval accuracy" },
  { value: "4.2x", label: "Faster operational workflow throughput across client teams" },
];

export type CapabilityCategory = "agents" | "rag" | "evals" | "guardrails";

export const CAPABILITY_FILTERS: { value: "all" | CapabilityCategory; label: string }[] = [
  { value: "all", label: "All Systems" },
  { value: "agents", label: "Agents" },
  { value: "rag", label: "Enterprise RAG" },
  { value: "evals", label: "Fine-Tuning" },
  { value: "guardrails", label: "Guardrails" },
];

export type Capability = {
  category: CapabilityCategory;
  icon: string;
  eyebrow: string;
  title: string;
  description: string;
  metrics: { value: string; label: string }[];
  stack: string[];
  architecture: string;
  timeline: string;
};

export const CAPABILITIES: Capability[] = [
  {
    category: "agents",
    icon: "smart_toy",
    eyebrow: "Autonomous Agents",
    title: "Multi-Agent Triage & Execution",
    description:
      "Tool-calling agents that resolve tier-2 support, claims, and ops workflows with human-in-the-loop checkpoints.",
    metrics: [
      { value: "94.8%", label: "auto-resolved" },
      { value: "310 ms", label: "p95 tool hop" },
      { value: "0", label: "unverified writes" },
    ],
    stack: ["LangGraph", "Temporal", "OpenTelemetry"],
    architecture:
      "Durable execution via Temporal ensures every API call is idempotent, replayable, and auditable with full state snapshots.",
    timeline: "3–5 weeks",
  },
  {
    category: "rag",
    icon: "database",
    eyebrow: "Enterprise RAG",
    title: "Hybrid Retrieval & Citations",
    description:
      "Dense + sparse BM25 search with cross-encoder reranking and strict row-level access control across private corpora.",
    metrics: [
      { value: "14.2M", label: "indexed chunks" },
      { value: "99.4%", label: "citation match" },
      { value: "RBAC", label: "document ACLs" },
    ],
    stack: ["pgvector", "Cohere Rerank", "Unstructured"],
    architecture:
      "Every retrieved chunk carries source document permissions, ensuring users never surface answers from restricted folders.",
    timeline: "2–4 weeks",
  },
  {
    category: "evals",
    icon: "tune",
    eyebrow: "Fine-Tuning & Evals",
    title: "Domain Model Distillation",
    description: "Distill frontier reasoning into fast, self-hosted 8B–32B models backed by CI-gated regression benchmarks.",
    metrics: [
      { value: "-62%", label: "inference cost" },
      { value: "1,240", label: "golden evals" },
      { value: "vLLM", label: "VPC hosting" },
    ],
    stack: ["PyTorch", "LoRA", "Weights & Biases"],
    architecture:
      "Automated GitHub Actions eval gates block any prompt or weight release that regresses accuracy or latency thresholds.",
    timeline: "4 weeks",
  },
  {
    category: "guardrails",
    icon: "security",
    eyebrow: "Security & Guardrails",
    title: "Deterministic Policy Firewall",
    description:
      "Real-time prompt-injection defense, PII scrubbing, and strict JSON schema enforcement before any response reaches users.",
    metrics: [
      { value: "< 18 ms", label: "policy check" },
      { value: "100%", label: "PII redaction" },
      { value: "JSON", label: "strict schema" },
    ],
    stack: ["Presidio", "Pydantic", "Cloudflare Workers"],
    architecture:
      "Dual-layer validation catches jailbreak patterns at ingress and enforces typed Pydantic schemas on model egress.",
    timeline: "1–2 weeks",
  },
];

export type Testimonial = { outcome: string; quote: string; name: string; role: string; avatar: string };

export const TESTIMONIALS: Testimonial[] = [
  {
    outcome: "42 min → 90 sec review",
    quote:
      "Kestrel shipped a HIPAA-compliant triage agent in four weeks that cites exact policy clauses. Our clinical ops team trusts it because every claim links to source.",
    name: "Elena Vance",
    role: "VP Operations, Meridian Health",
    avatar:
      "https://lh3.googleusercontent.com/aida/ALJJyrCsSrTbmho-WS1G7j6am1gSi874SKSaQiKSSIgNQbFJCzYkK1iwJpyvKkD3ygdIPw_Obq4WslGQRyzVT_RYbFnKH1vP19zrqauGoIau2-bGGU9XkqqUZ0aMbnZWsjTaqDarg7ZGxriyopw9ue0fKljmVj9U86ZG5ECtXRxhL-GQNi19qd8RR2opwex4EQfS1txAbdpBMwi8Ml79hC9p8Ih5VLZEvnzmIxOQHZXwNtpvigmKK20",
  },
  {
    outcome: "180K manifests / mo",
    quote:
      "Previous vendors gave us chat demos that broke on edge cases. Kestrel built a deterministic extraction pipeline with 99.6% schema compliance on day one.",
    name: "Marcus Chen",
    role: "CTO, Northstar Logistics",
    avatar:
      "https://lh3.googleusercontent.com/aida/ALJJyrDx6Mmn-wfBwfXhg0Lj-gzgC1Q0_XbnAMB1HkGCilMd2KTy3AKw7I69OPELo4AnTg3hz-c8nICRAgwh1chsa6JZ6oxy33vHDT_6_uNhD0YoF57GSVwZdadFpisffzv52rIFbYSXbk_kxaGwcHIJtZxCIUCNeGzdkfgYbbD_wALAs8KgALl_vV-lvEsMzL0DBDVDDTG3D3_LQmJcAzQxSgh3fVNJBhLNRyFahrQBlHwLSrXcVPLP",
  },
  {
    outcome: "Shipped in 5 weeks",
    quote:
      "Their eval harness caught three subtle compliance edge cases before launch. Having full ownership of the codebase made security sign-off effortless.",
    name: "Priya Nair",
    role: "Head of Product, Vantage FinTech",
    avatar:
      "https://lh3.googleusercontent.com/aida/ALJJyrB1WD67M67UvU70s85ikHErkjz0t50b1DDSqDTz9gVMWNMFLNYBk8ZERNmFO6kFpH4gvKV1pEPXcEdyAX17Uk82bRuGSAwYKd365U0U3Gv6h7NXjQ_y_ENZuhMchI2iWFghhXW4O1q39iN4gQBCArDWJEWWyFh277nzfJtFmOmq1dHWqrzKAgz3-Yj7EqJYYrVwQetzvZiwzV5eDA_wi5Ugidvx2xCeO_Q0YK1YsHPnVhIx5Wc",
  },
];

export const SCOPE_OPTIONS: { value: FocusArea; icon: string }[] = [
  { value: "Autonomous Agent", icon: "smart_toy" },
  { value: "Enterprise RAG", icon: "database" },
  { value: "Fine-Tuning & Evals", icon: "tune" },
  { value: "Security & Guardrails", icon: "security" },
];

export const SCOPING_DELIVERABLES = [
  "45-minute architecture & feasibility review",
  "Custom eval benchmark & latency targets",
  "Fixed-scope 4-week production pilot",
];

/**
 * Display copy for paid engagements. Amounts are charged from the Stripe Prices
 * set in STRIPE_PRICE_* — keep `price` here in sync when you change them in Stripe.
 */
export const ENGAGEMENT_PLANS = [
  {
    id: "pilot",
    eyebrow: "Start here",
    name: "Production Pilot",
    price: "$12,000",
    cadence: "deposit",
    description: "A fixed-scope, 4-week build that ships one production workflow end-to-end on your cloud.",
    features: [
      "Architecture brief & eval benchmark",
      "Production deployment with OpenTelemetry tracing",
      "Full source-code ownership",
      "Deposit credited against the pilot invoice",
    ],
    cta: "Reserve a pilot slot",
    highlighted: true,
  },
  {
    id: "retainer",
    eyebrow: "After launch",
    name: "Support Retainer",
    price: "$8,500",
    cadence: "/ month",
    description: "Keep shipped systems sharp: continuous evals, model upgrades and priority engineering support.",
    features: [
      "Eval-suite maintenance & regression gates",
      "Quarterly model and prompt upgrades",
      "4-hour response on production incidents",
      "Cancel any time from the client portal",
    ],
    cta: "Start retainer",
    highlighted: false,
  },
] as const;
