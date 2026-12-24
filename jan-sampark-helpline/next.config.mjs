/** @type {import('next').NextConfig} */
export default {
  reactStrictMode: true,
  experimental: { serverActions: { bodySizeLimit: "40mb" } }, // admin photo uploads (10 x 4 MB)
};
