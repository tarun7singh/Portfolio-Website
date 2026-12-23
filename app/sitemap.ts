import { getAllPosts } from "lib/blog";
import type { MetadataRoute } from "next";

const siteUrl = "https://tarunsingh.dev";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, lastModified: "2026-12-23" },
    { url: `${siteUrl}/blog/`, lastModified: "2026-12-23" },
    { url: `${siteUrl}/resume/`, lastModified: "2026-12-22" },
    { url: `${siteUrl}/open-source/`, lastModified: "2026-12-22" },
    { url: `${siteUrl}/projects/coach-bo/`, lastModified: "2026-12-22" },
    { url: `${siteUrl}/projects/flag-guard/`, lastModified: "2026-12-22" },
    { url: `${siteUrl}/flag-guard/privacy/`, lastModified: "2026-12-22" },
    { url: `${siteUrl}/Resume.pdf`, lastModified: "2026-12-22" },
  ];

  const blogRoutes: MetadataRoute.Sitemap = getAllPosts().map((post) => ({
    url: `${siteUrl}/blog/${post.slug}/`,
    lastModified: post.updated || post.date || "2026-12-22",
  }));

  return [...staticRoutes, ...blogRoutes];
}
