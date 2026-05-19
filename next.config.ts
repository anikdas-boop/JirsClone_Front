import type { NextConfig } from "next";
// import withPWAInit from "@ducanh2912/next-pwa";

// const withPWA = withPWAInit({
//   dest: "public",
//   cacheOnFrontEndNav: true,
//   aggressiveFrontEndNavCaching: true,
//   reloadOnOnline: true,
//   disable: process.env.NODE_ENV === "development", // Disable PWA in dev to prevent caching headaches
// })

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
};

// export default withPWA(nextConfig);
export default nextConfig;
