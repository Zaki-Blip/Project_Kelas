import type { NextConfig } from "next";

const isProduction = process.env.NODE_ENV === "production";

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-DNS-Prefetch-Control", value: "on" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  {
    key: "Permissions-Policy",
    value:
      "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  },
  ...(isProduction
    ? [
        {
          key: "Strict-Transport-Security",
          value: "max-age=63072000; includeSubDomains; preload",
        },
      ]
    : []),
];


const nextConfig: NextConfig = {
  allowedDevOrigins: ["10.16.144.146"],
  poweredByHeader: false,
  serverExternalPackages: ["@node-rs/argon2", "@prisma/adapter-mariadb", "mariadb"],
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 2678400,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.public.blob.vercel-storage.com",
      },
    ],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "4mb",
    },
  },
  async redirects() {
    // Project catalogue pages stay in the codebase but are no longer the main
    // feature. Temporary redirects keep bookmarks working without committing
    // to a permanent move.
    return [
      {
        source: "/admin",
        destination: "/admin/memory-kelas",
        permanent: false,
      },
      {
        source: "/admin/projects",
        destination: "/admin/memory-kelas",
        permanent: false,
      },
      {
        source: "/admin/projects/:path*",
        destination: "/admin/memory-kelas",
        permanent: false,
      },
      {
        source: "/admin/categories",
        destination: "/admin/memory-kelas",
        permanent: false,
      },
      {
        source: "/admin/categories/:path*",
        destination: "/admin/memory-kelas",
        permanent: false,
      },
      {
        source: "/admin/technologies",
        destination: "/admin/memory-kelas",
        permanent: false,
      },
      {
        source: "/admin/technologies/:path*",
        destination: "/admin/memory-kelas",
        permanent: false,
      },
      {
        source: "/dashboard",
        destination: "/memory-kelas",
        permanent: false,
      },
      {
        source: "/projects",
        destination: "/memory-kelas",
        permanent: false,
      },
      {
        source: "/projects/:path*",
        destination: "/memory-kelas",
        permanent: false,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
      {
        source: "/seed/(.*)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/icon.svg",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/icons/(.*)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/sw.js",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=0, must-revalidate",
          },
          {
            key: "Service-Worker-Allowed",
            value: "/",
          },
        ],
      },
      {
        source: "/offline.html",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=0, must-revalidate",
          },
        ],
      },
      {
        source: "/manifest.webmanifest",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=3600",
          },
        ],
      },
      {
        source: "/opengraph-image",
        headers: [
          {
            key: "Cache-Control",
            value:
              "public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
