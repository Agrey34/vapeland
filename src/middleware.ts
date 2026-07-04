import { NextRequest, NextResponse } from "next/server";

/**
 * Security Middleware
 *
 * Applies security headers to all responses:
 *   - Content-Security-Policy: Restricts resource loading to prevent XSS
 *   - X-Frame-Options: Prevents clickjacking
 *   - X-Content-Type-Options: Prevents MIME-type sniffing
 *   - Referrer-Policy: Controls referrer information leakage
 *   - Permissions-Policy: Restricts browser features
 *   - Strict-Transport-Security: Enforces HTTPS in production
 *   - X-DNS-Prefetch-Control: Controls DNS prefetching
 */
export function middleware(request: NextRequest) {
  const response = NextResponse.next();

  // Content Security Policy
  // Allows: self, inline styles (Tailwind), images from any source, fonts from CDN
  response.headers.set(
    "Content-Security-Policy",
    [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'",  // unsafe-eval needed for Next.js dev
      "style-src 'self' 'unsafe-inline'",                 // unsafe-inline needed for Tailwind
      "img-src 'self' data: blob: https: http:",
      "font-src 'self' https://fonts.gstatic.com",
      "connect-src 'self' https: http: ws: wss:",         // API calls, websockets
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join("; ")
  );

  // Prevent clickjacking
  response.headers.set("X-Frame-Options", "DENY");

  // Prevent MIME-type sniffing
  response.headers.set("X-Content-Type-Options", "nosniff");

  // Control referrer leakage
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");

  // Restrict browser features
  response.headers.set(
    "Permissions-Policy",
    [
      "camera=()",
      "microphone=()",
      "geolocation=()",
      "payment=()",
      "usb=()",
      "magnetometer=()",
      "gyroscope=()",
      "accelerometer=()",
    ].join(", ")
  );

  // Enforce HTTPS in production (1 year, include subdomains)
  if (process.env.NODE_ENV === "production") {
    response.headers.set(
      "Strict-Transport-Security",
      "max-age=31536000; includeSubDomains; preload"
    );
  }

  // Control DNS prefetching
  response.headers.set("X-DNS-Prefetch-Control", "on");

  // Remove server identification
  response.headers.set("X-Powered-By", "Z Vape");

  // Non-standard but useful: hide technology stack
  response.headers.delete("x-nextjs-matched-path");
  response.headers.delete("x-matched-path");

  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (images, etc.)
     */
    "/((?!_next/static|_next/image|favicon\\.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};