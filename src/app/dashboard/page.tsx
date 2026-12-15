import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PaymentHistory, ScopingRequests } from "@/components/dashboard/activity";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { Notice, noticeFromParams } from "@/components/dashboard/notice";
import { PlanCards } from "@/components/dashboard/plan-cards";
import { Container } from "@/components/layout";
import { syncCheckoutSessionForUser } from "@/lib/billing/sync";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Client portal", robots: { index: false } };

type SearchParams = Promise<Record<string, string | undefined>>;

export default async function DashboardPage({ searchParams }: { searchParams: SearchParams }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/dashboard");

  const params = await searchParams;

  // Don't make the user wait on the webhook after a successful checkout.
  if (params.checkout === "success" && params.session_id) {
    await syncCheckoutSessionForUser(params.session_id, user.id);
  }

  // RLS scopes every query to the signed-in user.
  const [profileRes, paymentsRes, subsRes, requestsRes] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
    supabase.from("payments").select("*").order("created_at", { ascending: false }).limit(50),
    supabase.from("subscriptions").select("*").order("created_at", { ascending: false }).limit(1),
    supabase.from("scoping_requests").select("*").order("created_at", { ascending: false }).limit(20),
  ]);

  const payments = paymentsRes.data ?? [];
  const notice = noticeFromParams(params);
  const greetingName = profileRes.data?.full_name?.split(" ")[0];

  return (
    <div className="starfield-bg flex min-h-screen flex-col">
      <DashboardHeader email={user.email ?? ""} />
      <main className="flex-1">
        <Container className="flex flex-col gap-gutter-xl py-gutter-xl md:py-12">
          <div className="flex flex-col gap-gutter-sm">
            <span className="font-mono text-label-sm uppercase text-secondary">Client portal</span>
            <h1 className="font-headline text-headline-lg-mobile text-on-surface md:text-headline-lg">
              {greetingName ? `Welcome back, ${greetingName}.` : "Welcome back."}
            </h1>
            <p className="max-w-prose font-body text-body-md text-on-surface-variant">
              Reserve a pilot, manage your retainer, and track every scoping request in one place.
            </p>
          </div>

          {notice && <Notice {...notice} />}

          <PlanCards
            pilotPayment={payments.find((p) => p.kind === "pilot_deposit" && p.status === "paid")}
            subscription={subsRes.data?.[0]}
            hasBillingAccount={Boolean(profileRes.data?.stripe_customer_id)}
            focusPlan={params.plan}
          />

          <div className="grid grid-cols-1 items-start gap-gutter-lg lg:grid-cols-5">
            <div className="lg:col-span-3">
              <PaymentHistory payments={payments} />
            </div>
            <div className="lg:col-span-2">
              <ScopingRequests requests={requestsRes.data ?? []} />
            </div>
          </div>
        </Container>
      </main>
    </div>
  );
}
