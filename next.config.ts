import { existsSync } from "node:fs";
import { join } from "node:path";
import type { NextConfig } from "next";

// Optional assets the owner drops into public/ later. Detected at build time so
// the app never requests a file that is not there (no 404s, no broken links).
const hasPublic = (file: string) => (existsSync(join(process.cwd(), "public", file)) ? "1" : "0");

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_HAS_WALLPAPER: hasPublic("wallpaper-bliss.jpg"),
    NEXT_PUBLIC_HAS_RESUME: hasPublic("resume.pdf"),
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
