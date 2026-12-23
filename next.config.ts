import type { NextConfig } from "next";

const imageHosts = [
  "bookshoper.com",
  "dheebooks.com",
  "boibazar.com",
  "harekrokom.com",
  "eboighar.com",
  "baatighar.com",
  "rokomari.com",
  "wafilife.com",
  "prothoma.com",
] as const;
const imageProtocols = ["https", "http"] as const;

const nextConfig: NextConfig = {
  images: {
    remotePatterns: imageHosts.flatMap((domain) => imageProtocols.flatMap((protocol) => [
      { protocol, hostname: domain },
      { protocol, hostname: `**.${domain}` },
    ])),
  },
};

export default nextConfig;
