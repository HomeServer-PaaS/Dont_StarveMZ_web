import type { NextConfig } from "next";

const apiUrl = process.env.API_URL ?? "http://localhost:8080";

const nextConfig: NextConfig = {
  // Bundles only the files the production server needs, for the Docker image.
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
  // Same-origin /api keeps the login and CSRF cookies working without CORS.
  rewrites() {
    return [{ source: "/api/:path*", destination: `${apiUrl}/api/:path*` }];
  },
};

export default nextConfig;
