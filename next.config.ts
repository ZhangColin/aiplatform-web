import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  outputFileTracingIncludes: {
    "/**": ["node_modules/@swc/helpers/**"],
  },
  rewrites: async () => {
    const backendUrl = process.env.BACKEND_URL || "http://localhost:8888";
    return [
      {
        source: "/api/:path*",
        destination: `${backendUrl}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
