import type { MetadataRoute } from "next";

export const dynamic = "force-static";

const siteUrl = "https://hifznexa.github.io/HifzNexa";

export default function sitemap(): MetadataRoute.Sitemap {
  const updated = new Date("2026-12-24T00:00:00.000Z");
  return [
    { url: siteUrl + "/", lastModified: updated, changeFrequency: "weekly", priority: 1 },
    { url: siteUrl + "/quran/", lastModified: updated, changeFrequency: "weekly", priority: 0.9 },
    { url: siteUrl + "/audio/", lastModified: updated, changeFrequency: "weekly", priority: 0.8 },
    { url: siteUrl + "/learning/", lastModified: updated, changeFrequency: "monthly", priority: 0.7 },
  ];
}
