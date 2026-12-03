const origin = process.env.FLY_API_ORIGIN
    ?? (process.env.VERCEL_ENV === "production" ? "https://page-eeev-g.fly.dev" : undefined);
const api = typeof origin === "string" && URL.canParse(origin) ? new URL(origin) : undefined;

if (!api || api.protocol !== "https:" || api.username || api.password || api.pathname !== "/" || api.search || api.hash) {
    throw new Error("Set FLY_API_ORIGIN to the HTTPS origin of the Fly.io API.");
}

const pages = "/:page(about|contact|services|work|case-studies)";
const solutions = "/solutions/:slug?";
const apiPaths = "/api/:path*";
const adminPages = "/admin/:path*";
const adminApi = ["/api/admin/:path*", "/api/auth/:path*"];
const securityHeaders = [
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "X-Frame-Options", value: "DENY" },
];

const htmlHeaders = [
    ...securityHeaders,
    { key: "Cache-Control", value: "no-cache" },
    {
        key: "Content-Security-Policy",
        value: "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'",
    },
];

export const config = {
    framework: "vite",
    installCommand: "npm ci",
    buildCommand: "npm run build -w @aethelyn/shared && npm run build -w @aethelyn/web",
    outputDirectory: "apps/web/dist",
    git: { deploymentEnabled: { "**": false, main: true } },
    proxy: { entrypoint: "proxy.ts", matcher: adminApi },
    rewrites: [
        { source: apiPaths, destination: `${api.origin}${apiPaths}` },
        { source: adminPages, destination: "/index.html" },
        { source: pages, destination: "/index.html" },
        { source: solutions, destination: "/index.html" },
    ],
    headers: [
        ...["/", "/index.html", pages, solutions].map((source) => ({ source, headers: htmlHeaders })),
        {
            source: adminPages,
            headers: [
                ...securityHeaders,
                {
                    key: "Content-Security-Policy",
                    value: "default-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
                },
                { key: "Cache-Control", value: "no-store" },
                { key: "X-Robots-Tag", value: "noindex, nofollow" },
            ],
        },
        { source: apiPaths, headers: [{ key: "Cache-Control", value: "no-store" }] },
        {
            source: "/assets/:file([\\w-]+-[\\w-]{8}\\.[a-zA-Z0-9]+)",
            headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
        },
        {
            source: "/:folder(brand|images)/:path*",
            headers: [{ key: "Cache-Control", value: "public, max-age=300" }],
        },
    ],
};

export default config;
