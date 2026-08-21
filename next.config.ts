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
      // BFF 四端点：/auth/login /auth/callback /auth/logout（spec 0004 §1，
      // 整页跳转 / form POST，非 fetch）。cookie 经代理落在 3333 origin。
      {
        source: "/auth/:path*",
        destination: `${backendUrl}/auth/:path*`,
      },
    ];
  },
};

export default nextConfig;
