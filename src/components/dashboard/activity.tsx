import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button-variants";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icon";
import { formatMoney } from "@/lib/billing/plans";
import type { Row, ScopingStatus } from "@/lib/supabase/types";
import { cn } from "@/lib/utils";

const shortDate = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

function PanelHeader({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-gutter-sm">
      <h2 className="font-headline text-title-lg text-on-surface">{title}</h2>
      {action}
    </div>
  );
}

function EmptyState({ icon, children }: { icon: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-gutter-sm rounded-md border border-dashed border-outline-variant px-gutter-md py-gutter-xl text-center">
      <Icon name={icon} className="text-headline-md text-outline" />
      <p className="max-w-xs font-body text-body-sm text-on-surface-variant">{children}</p>
    </div>
  );
}

export function PaymentHistory({ payments }: { payments: Row<"payments">[] }) {
  return (
    <Card className="gap-gutter-md">
      <PanelHeader title="Payment history" />
      {payments.length === 0 ? (
        <EmptyState icon="receipt_long">Payments and receipts will appear here after your first checkout.</EmptyState>
      ) : (
        <div className="-mx-gutter-lg overflow-x-auto">
          <table className="w-full min-w-[480px] border-collapse text-left">
            <thead>
              <tr className="border-b border-outline-variant font-mono text-label-sm uppercase text-on-surface-variant">
                <th scope="col" className="px-gutter-lg py-2 font-semibold">Date</th>
                <th scope="col" className="py-2 font-semibold">Description</th>
                <th scope="col" className="py-2 text-right font-semibold">Amount</th>
                <th scope="col" className="px-gutter-lg py-2 text-right font-semibold">
                  <span className="sr-only">Status / receipt</span>
                </th>
              </tr>
            </thead>
            <tbody className="font-body text-body-sm">
              {payments.map((p) => (
                <tr key={p.id} className="border-b border-outline-variant/60 transition-colors duration-state-change last:border-0 hover:bg-surface-container/50">
                  <td className="whitespace-nowrap px-gutter-lg py-3 tabular-nums text-on-surface-variant">{shortDate(p.created_at)}</td>
                  <td className="py-3 text-on-surface">{p.description ?? (p.kind === "retainer" ? "Support retainer" : "Pilot deposit")}</td>
                  <td className="whitespace-nowrap py-3 text-right tabular-nums text-on-surface">{formatMoney(p.amount, p.currency)}</td>
                  <td className="whitespace-nowrap px-gutter-lg py-3 text-right">
                    {p.status === "refunded" ? (
                      <Badge variant="outline">Refunded</Badge>
                    ) : p.receipt_url ? (
                      <a
                        href={p.receipt_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-gutter-xs rounded font-label text-label-md text-secondary transition-colors duration-state-change hover:text-on-surface"
                      >
                        Invoice
                        <Icon name="open_in_new" className="text-[14px]" />
                      </a>
                    ) : (
                      <Badge variant="success">Paid</Badge>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

const REQUEST_STATUS: Record<ScopingStatus, string> = {
  new: "In review",
  contacted: "Brief sent",
  qualified: "Qualified",
  closed: "Closed",
};

export function ScopingRequests({ requests }: { requests: Row<"scoping_requests">[] }) {
  return (
    <Card className="gap-gutter-md">
      <PanelHeader
        title="Scoping requests"
        action={
          <Link href="/#signup" className={cn(buttonVariants({ variant: "subtle", size: "sm" }))}>
            <Icon name="add" />
            New request
          </Link>
        }
      />
      {requests.length === 0 ? (
        <EmptyState icon="assignment">Share a workflow bottleneck and an engineer will reply with an architecture brief within 24 hours.</EmptyState>
      ) : (
        <ul className="flex flex-col divide-y divide-outline-variant/60">
          {requests.map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-gutter-md py-3 first:pt-0 last:pb-0">
              <div className="min-w-0">
                <p className="truncate font-label text-label-lg text-on-surface">{r.focus_area}</p>
                <p className="truncate font-body text-body-sm text-on-surface-variant">
                  {r.company} · {shortDate(r.created_at)}
                </p>
              </div>
              <Badge variant={r.status === "new" ? "primary" : "outline"}>{REQUEST_STATUS[r.status as ScopingStatus] ?? r.status}</Badge>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
