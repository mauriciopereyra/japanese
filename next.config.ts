import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    domains: ['raw.githubusercontent.com'], // <--- tu host externo
  },
};

export default nextConfig;
