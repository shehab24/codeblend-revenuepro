import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Private or transactional pages; they also carry a noindex tag.
      disallow: ["/dashboard", "/api/", "/share/", "/pay"],
    },
    sitemap: "https://codeblend.co/sitemap.xml",
  };
}
