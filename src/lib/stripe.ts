import "server-only";
import Stripe from "stripe";
import { serverEnv } from "@/lib/env";

let stripe: Stripe | undefined;

/** Pinned to the SDK's bundled API version, so upgrades are explicit (bump the package). */
export function getStripe(): Stripe {
  stripe ??= new Stripe(serverEnv().STRIPE_SECRET_KEY, {
    appInfo: { name: "kestrel-web" },
    maxNetworkRetries: 2,
  });
  return stripe;
}
