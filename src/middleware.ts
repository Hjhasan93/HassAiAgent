import type { NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function middleware(request: NextRequest) {
  return updateSession(request);
}

// Only auth-aware routes. The marketing page stays fully static.
export const config = {
  matcher: ["/dashboard/:path*", "/login"],
};
