import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production" || !!process.env.VERCEL;

// Allow specifying a custom backend URL (stripping the trailing /api if present for proxy mapping)
const rawApiUrl = process.env.NEXT_PUBLIC_API_URL || "";
const customBackendUrl = rawApiUrl.startsWith("http") 
  ? rawApiUrl.replace(/\/api\/?$/, "") 
  : null;

const backendUrl = customBackendUrl || (isProd ? "/_/backend" : "http://localhost:8000");

const nextConfig: any = {
  devIndicators: false,
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${backendUrl}/api/:path*`,
      },
      {
        source: "/uploads/:path*",
        destination: `${backendUrl}/uploads/:path*`,
      },
    ];
  },
};

export default nextConfig;


