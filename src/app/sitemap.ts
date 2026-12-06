import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const routes = [
    { path: "", priority: 1.0 },
    { path: "/launch-video", priority: 0.9 },
    { path: "/clipper", priority: 0.85 },
    { path: "/pricing", priority: 0.8 },
    { path: "/blog", priority: 0.8 },
    { path: "/blog/we-tried-5-ai-video-editors", priority: 0.8 },
    { path: "/tutorial", priority: 0.6 },
    { path: "/book-a-demo", priority: 0.5 },
    { path: "/contact", priority: 0.4 },
    { path: "/privacy", priority: 0.3 },
    { path: "/terms", priority: 0.3 },
  ];

  return routes.map((r) => ({
    url: `https://www.heavenclip.com${r.path}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: r.priority,
  }));
}
