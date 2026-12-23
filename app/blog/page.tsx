import { BlogIndexClient } from "components/Blog/BlogIndexClient";
import { Container } from "components/Container";
import { Footer } from "components/Footer";
import { Header } from "components/Header";
import {
  formatPostDate,
  getAllPosts,
  getTagToneClass,
} from "lib/blog";
import type { Metadata } from "next";
import Link from "next/link";

const siteUrl = "https://tarunsingh.dev";
const pageUrl = `${siteUrl}/blog/`;
const ogImageUrl = `${siteUrl}/og-image.png`;
const pageTitle = "Blog — Engineering Notes & Write-Ups";
const fullTitle = `${pageTitle} | Tarun Singh`;
const pageDescription =
  "Short, practical engineering write-ups by Tarun Singh (tarun7singh) on production AI systems, Next.js performance, browser extensions, and open source tools.";

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      "@id": `${pageUrl}#collection`,
      url: pageUrl,
      name: fullTitle,
      description: pageDescription,
      inLanguage: "en-US",
      isPartOf: { "@id": `${siteUrl}/#website` },
      breadcrumb: { "@id": `${pageUrl}#breadcrumb` },
      author: { "@id": `${siteUrl}/#person` },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${pageUrl}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Tarun Singh", item: `${siteUrl}/` },
        { "@type": "ListItem", position: 2, name: "Blog", item: pageUrl },
      ],
    },
  ],
};

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  alternates: {
    canonical: pageUrl,
    types: {
      "application/rss+xml": `${siteUrl}/rss.xml`,
    },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: pageUrl,
    title: fullTitle,
    description: pageDescription,
    siteName: "Tarun Singh",
    images: [{ url: ogImageUrl, width: 1200, height: 630, type: "image/png", alt: "Tarun Singh Engineering Blog" }],
  },
  twitter: {
    card: "summary_large_image",
    site: "@tarun7singh",
    creator: "@tarun7singh",
    title: fullTitle,
    description: pageDescription,
    images: [{ url: ogImageUrl, alt: "Tarun Singh Engineering Blog" }],
  },
};

export default function BlogPage() {
  const posts = getAllPosts();
  const allTags = [...new Set(posts.flatMap((post) => post.tags))].sort();
  const summaries = posts.map((post) => ({
    slug: post.slug,
    title: post.title,
    description: post.description,
    date: post.date,
    formattedDate: formatPostDate(post.date),
    readMin: post.readMin,
    tags: post.tags,
    tagClasses: Object.fromEntries(
      post.tags.map((tag) => [tag, getTagToneClass(tag)])
    ),
  }));

  return (
    <div className="blog-shell min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <Header />
      <main id="content" className="pt-28 md:pt-32 pb-8">
        <Container className="max-w-3xl">
          <nav
            aria-label="Breadcrumb"
            className="mb-6 text-sm text-black-700 dark:text-white-500"
          >
            <Link href="/" className="text-blue-700 hover:underline">
              Home
            </Link>{" "}
            / <span className="text-black-900 dark:text-white-900">Blog</span>
          </nav>

          <section className="pb-7 mb-7 border-b border-dashed border-white-700/50 dark:border-white-300">
            <span className="blog-eyebrow">Writing &amp; Engineering Notes</span>
            <h1 className="mt-2.5 text-4xl font-bold tracking-tight text-black-900 dark:text-white-900 md:text-5xl">
              Blog
            </h1>
            <p className="mt-3 text-base md:text-lg leading-7 text-black-700 dark:text-white-700 max-w-2xl">
              Short engineering write-ups on production AI systems, Next.js
              performance, browser extensions, and open source tools I have
              built.
            </p>
          </section>

          <BlogIndexClient posts={summaries} allTags={allTags} />
        </Container>
      </main>
      <Footer />
    </div>
  );
}
