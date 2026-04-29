const withPWA = require("next-pwa")({
  dest: "public",
  register: true,
  skipWaiting: true,
  disable: process.env.NODE_ENV === "development",
  dynamicStartUrl: false,
  runtimeCaching: [
    {
      urlPattern: /^https:\/\/.*\.supabase\.co\/.*/i,
      handler: "NetworkFirst",
      options: {
        cacheName: "supabase-cache",
        expiration: { maxEntries: 50, maxAgeSeconds: 300 },
      },
    },
    {
      urlPattern: /\/api\/chat/,
      handler: "NetworkOnly",
      options: {
        cacheName: "api-chat-bypass",
      },
    },
    {
      urlPattern: /\/api\/ai\/.*/,
      handler: "NetworkOnly",
      options: {
        cacheName: "api-ai-bypass",
      },
    },
    {
      urlPattern: /\/_next\/static\/.*/i,
      handler: "CacheFirst",
      options: {
        cacheName: "static-assets",
        expiration: { maxEntries: 200, maxAgeSeconds: 86400 },
      },
    },
    {
      urlPattern: /\/(login|student\/topics|student\/progress|student\/practice|teacher\/dashboard|teacher\/library)$/i,
      handler: "StaleWhileRevalidate",
      options: {
        cacheName: "equipai-pages",
        expiration: { maxEntries: 25, maxAgeSeconds: 86400 },
      },
    },
  ],
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**.supabase.co" },
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "2mb",
    },
  },
};

module.exports = withPWA(nextConfig);
