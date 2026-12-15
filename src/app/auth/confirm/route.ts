import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { safeNextPath } from "@/lib/site-url";
import { createClient } from "@/lib/supabase/server";

/**
 * Magic-link landing route. Supports both:
 *  - token_hash links (recommended email template; works across browsers/devices)
 *  - PKCE `code` links (Supabase's default template, same browser only)
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const next = safeNextPath(searchParams.get("next"));
  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;
  const code = searchParams.get("code");

  const supabase = await createClient();
  let failed = true;

  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
    failed = Boolean(error);
  } else if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    failed = Boolean(error);
  }

  if (failed) {
    const url = new URL("/login", origin);
    url.searchParams.set("error", "link-expired");
    url.searchParams.set("next", next);
    return NextResponse.redirect(url);
  }
  return NextResponse.redirect(new URL(next, origin));
}
