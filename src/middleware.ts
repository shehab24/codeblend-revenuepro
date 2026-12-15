import { NextResponse, type NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { BANGLA_COUNTRIES, DEFAULT_LOCALE, LOCALE_COOKIE, isBnOnlyPath, isLocale, isMarketingPath, type Locale } from "@/lib/i18n/config";

// Locale for a visitor hitting an unprefixed marketing URL:
// 1. their saved choice from the language switcher,
// 2. their country (Vercel, Cloudflare or an nginx GeoIP header) — Bangladesh gets Bangla,
// 3. otherwise English.
function preferredLocale(req: NextRequest): Locale {
  const saved = req.cookies.get(LOCALE_COOKIE)?.value;
  if (isLocale(saved)) return saved;

  const country = (
    req.headers.get("x-vercel-ip-country") ??
    req.headers.get("cf-ipcountry") ??
    req.headers.get("x-country-code") ??
    ""
  ).toUpperCase();
  return BANGLA_COUNTRIES.has(country) ? "bn" : DEFAULT_LOCALE;
}

// Routes that should be accessible without authentication
const publicRoutes = [
  "/",
  "/en",
  "/bn",
  "/sign-in",
  "/sign-up",
  "/api/auth",
  "/api/webhooks",
  "/api/v1/pixel-config",
  "/api/v1/codepay",
  "/api/v1/payments",
];

// Dashboard routes that need auth
const dashboardRoutes = [
  "/dashboard",
  "/en/dashboard",
  "/bn/dashboard",
];

function matchesRoute(pathname: string, routes: string[]): boolean {
  return routes.some(route => 
    pathname === route || pathname.startsWith(route + "/")
  );
}

export default async function middleware(req: NextRequest) {
  // Catch Preflight OPTIONS specifically and terminate instantly with HTTP OK
  if (req.method === "OPTIONS") {
    return new NextResponse(null, {
      status: 200,
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization, X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Date, X-Api-Version",
      },
    });
  }

  const host = req.headers.get("host") || "";
  const { pathname } = req.nextUrl;

  // 1. Subdomain isolation for pay.codeblend.co
  if (host.includes("pay.codeblend.co")) {
    const amount = req.nextUrl.searchParams.get("amount");
    const merchantId = req.nextUrl.searchParams.get("merchant_id");
    const hasParams = amount && merchantId;
    const isCodePayPath = pathname.startsWith("/pay/codepay/");

    // Redirect direct visitors accessing root or /pay without parameters to main domain
    if (pathname === "/") {
      if (!hasParams) {
        return NextResponse.redirect("https://codeblend.co");
      }
      const url = req.nextUrl.clone();
      url.pathname = "/pay";
      const res = NextResponse.rewrite(url);
      res.headers.set("Access-Control-Allow-Origin", "*");
      return res;
    }

    if (pathname === "/pay" && !hasParams) {
      return NextResponse.redirect("https://codeblend.co");
    }

    // Only allow /pay, /pay/codepay/[id], and the payment APIs
    const isPaymentPath = pathname === "/pay" || isCodePayPath || pathname.startsWith("/api/v1/payments");
    if (!isPaymentPath) {
      // Redirect all other requests on pay.codeblend.co to the main website
      return NextResponse.redirect("https://codeblend.co");
    }
  } else {
    // 2. Prevent accessing /pay directly from the main domain (codeblend.co) and redirect to the pay subdomain in production
    const isProduction = host.includes("codeblend.co") && !host.includes("pay.codeblend.co");

    if (pathname.startsWith("/pay/codepay/")) {
      if (isProduction) {
        return NextResponse.redirect(`https://pay.codeblend.co${pathname}${req.nextUrl.search}`);
      }
    } else if (pathname === "/pay") {
      if (isProduction) {
        const amount = req.nextUrl.searchParams.get("amount");
        const merchantId = req.nextUrl.searchParams.get("merchant_id");
        if (amount && merchantId) {
          return NextResponse.redirect(`https://pay.codeblend.co/pay${req.nextUrl.search}`);
        }
      }
      return NextResponse.redirect(new URL("/", req.url));
    }

    // 3. Retired landing page: send old links (incl. ads) to the home page.
    const retired = pathname.match(/^\/(?:(en|bn)\/)?discounted-offer\/?$/);
    if (retired) {
      const url = req.nextUrl.clone();
      url.pathname = `/${retired[1] ?? preferredLocale(req)}`;
      return NextResponse.redirect(url);
    }

    // 4. Product pages are Bangla-only: the English site forwards to services.
    if (pathname.startsWith("/en/") && isBnOnlyPath(pathname.slice(3))) {
      const url = req.nextUrl.clone();
      url.pathname = "/en/services";
      return NextResponse.redirect(url, 308);
    }

    // 5. Marketing pages live under /en and /bn; send unprefixed URLs to the right one.
    if (req.method === "GET" && isMarketingPath(pathname)) {
      const url = req.nextUrl.clone();
      const locale = isBnOnlyPath(pathname) ? "bn" : preferredLocale(req);
      url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
      return NextResponse.redirect(url);
    }
  }

  // 6. Check NextAuth session for protected routes (dashboard, etc.)
  // Skip public routes and admin API (uses its own API key auth)
  if (!matchesRoute(pathname, publicRoutes) && !pathname.startsWith("/_next") && !pathname.startsWith("/api/auth") && !pathname.startsWith("/api/admin")) {
    // Check if it's a dashboard or other protected route
    if (matchesRoute(pathname, dashboardRoutes) || pathname.startsWith("/api/")) {
      const token = await getToken({ 
        req, 
        secret: process.env.NEXTAUTH_SECRET 
      });
      
      if (!token) {
        // Redirect to sign-in with callback URL
        const signInUrl = new URL("/sign-in", req.url);
        signInUrl.searchParams.set("callbackUrl", pathname);
        return NextResponse.redirect(signInUrl);
      }
    }
  }

  // Forward the rest of the API payloads securely, wrapping generic access across origins
  const response = NextResponse.next();
  response.headers.set("Access-Control-Allow-Origin", "*");
  response.headers.set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  response.headers.set(
    "Access-Control-Allow-Headers",
    "Content-Type, Authorization, X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Date, X-Api-Version"
  );
  
  return response;
}

export const config = {
  matcher: [
    // Skip Next.js internals and all static files, unless found in search params
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    // Always run for API routes
    '/(api|trpc)(.*)',
  ],
};