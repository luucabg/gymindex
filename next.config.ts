import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  agentRules: false,
  distDir: process.env.NEXT_DIST_DIR || '.next',
  devIndicators: false,
  poweredByHeader: false,
  outputFileTracingIncludes: {'/api/consent-document':['./src/assets/fonts/*.ttf'],'/api/graduation-diploma':['./src/assets/fonts/*.ttf'],'/api/pdf-worker':['./node_modules/pdfjs-dist/build/pdf.worker.min.mjs']},
  // Auth and private file routes can carry one-time credentials or a private search.
  logging: { incomingRequests: { ignore: [/^\/(?:es|en|pt)\/(?:auth|invite|student-invite|login|register|forgot-password|set-password)(?:\/|\?|$)/,/^\/api\/square\/oauth\//,/^\/api\/(?:recognition|files|consent-document|consent-signature|graduation-diploma)(?:\/|\?|$)/] } },
  async headers() {
    return [{source:"/images/tatami-progress-:width(480|960)-v1.webp",headers:[
      {key:"Cache-Control",value:"public, max-age=31536000, immutable"},
    ]},{source:"/presentations/:asset*",headers:[
      {key:"Cache-Control",value:"public, max-age=31536000, immutable"},
    ]},{source:"/:path*",headers:[
      {key:"X-Content-Type-Options",value:"nosniff"},
      {key:"X-Frame-Options",value:"DENY"},
      {key:"Referrer-Policy",value:"no-referrer"},
      {key:"Content-Security-Policy",value:"frame-ancestors 'none'; base-uri 'self'; object-src 'none'"},
    ]},{source:"/sw.js",headers:[
      {key:"Content-Type",value:"application/javascript; charset=utf-8"},
      {key:"Cache-Control",value:"no-cache, no-store, must-revalidate"},
      {key:"Content-Security-Policy",value:"default-src 'self'; script-src 'self'"},
      {key:"Service-Worker-Allowed",value:"/"},
    ]}];
  },
  async redirects() {
    return [{ source: "/", destination: "/es", permanent: false }];
  },
};

export default nextConfig;
