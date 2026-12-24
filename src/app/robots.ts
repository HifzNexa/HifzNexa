import type { MetadataRoute } from "next";

const siteUrl = "https://hifznexa.github.io/HifzNexa";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/quran/", "/audio/", "/learning/"],
        disallow: [
          "/login/",
          "/register/",
          "/reset-password/",
          "/auth/",
          "/dashboard/",
          "/bookmarks/",
          "/my-hifz/",
          "/planner/",
          "/progress/",
          "/settings/",
          "/self-test/",
          "/voice-coach/",
          "/hifz-health/",
          "/mutashabihat/",
          "/tools/",
        ],
      },
    ],
    sitemap: siteUrl + "/sitemap.xml",
    host: siteUrl,
  };
}
