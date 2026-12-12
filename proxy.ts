import { NextResponse, type NextRequest } from "next/server";

// A quick check that saves signed-out visitors a round trip. Real access
// control happens in lib/dal.ts and in the backend.
export function proxy(request: NextRequest) {
  if (!request.cookies.has("session")) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
}

export const config = {
  matcher: ["/creator/:path*", "/participant/:path*"],
};
