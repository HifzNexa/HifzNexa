import type { MetadataRoute } from "next";

export const dynamic = "force-static";

const siteUrl = "https://hifznexa.github.io/HifzNexa";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: siteUrl + "/sitemap.xml",
    host: siteUrl,
  };
}
