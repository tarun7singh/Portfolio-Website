import { ReadingTools } from "components/Blog/ReadingTools";
import { Container } from "components/Container";
import { Footer } from "components/Footer";
import { Header } from "components/Header";
import {
  formatPostDate,
  getAllPosts,
  getPostBySlug,
  getTagToneClass,
  renderMarkdownWithToc,
} from "lib/blog";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

const siteUrl = "https://tarunsingh.dev";
const ogImageUrl = `${siteUrl}/og-image.png`;

export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) {
    return { title: "Post Not Found", robots: { index: false, follow: true } };
  }
  const pageUrl = `${siteUrl}/blog/${post.slug}/`;
  const fullTitle = `${post.title} | Tarun Singh`;

  return {
    title: post.title,
    description: post.description,
    alternates: { canonical: pageUrl },
    authors: [{ name: "Tarun Singh", url: `${siteUrl}/` }],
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
      type: "article",
      locale: "en_US",
      url: pageUrl,
      title: fullTitle,
      description: post.description,
      siteName: "Tarun Singh",
      publishedTime: post.date || undefined,
      modifiedTime: post.updated || post.date || undefined,
      authors: ["Tarun Singh"],
      tags: post.tags,
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          type: "image/png",
          alt: post.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      site: "@tarun7singh",
      creator: "@tarun7singh",
      title: fullTitle,
      description: post.description,
      images: [{ url: ogImageUrl, alt: post.title }],
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const posts = getAllPosts();
  const idx = posts.findIndex((p) => p.slug === slug);
  if (idx === -1) notFound();

  const post = posts[idx];
  const prev = idx > 0 ? posts[idx - 1] : null;
  const next = idx < posts.length - 1 ? posts[idx + 1] : null;
  const { html, toc } = renderMarkdownWithToc(post.content);
  const pageUrl = `${siteUrl}/blog/${post.slug}/`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${pageUrl}#article`,
        headline: post.title,
        description: post.description,
        url: pageUrl,
        datePublished: post.date || undefined,
        dateModified: post.updated || post.date || undefined,
        inLanguage: "en-US",
        image: ogImageUrl,
        keywords: post.tags.join(", "),
        wordCount: post.words,
        author: { "@id": `${siteUrl}/#person` },
        publisher: { "@id": `${siteUrl}/#person` },
        isPartOf: { "@id": `${siteUrl}/#website` },
        mainEntityOfPage: pageUrl,
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${pageUrl}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Tarun Singh", item: `${siteUrl}/` },
          { "@type": "ListItem", position: 2, name: "Blog", item: `${siteUrl}/blog/` },
          { "@type": "ListItem", position: 3, name: post.title, item: pageUrl },
        ],
      },
    ],
  };

  return (
    <div className="blog-shell min-h-screen">
      <ReadingTools />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <Header />
      <main id="content" className="pt-28 md:pt-32 pb-8">
        <Container className="max-w-5xl">
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_230px] gap-12 items-start">
            <article className="max-w-[68ch] min-w-0">
              <Link
                href="/blog/"
                className="inline-flex items-center gap-1.5 text-sm text-black-700 dark:text-white-500 hover:text-blue-700 transition-colors mb-6"
              >
                &larr; All posts
              </Link>

              <header className="mb-8">
                <h1 className="text-3xl md:text-4xl font-bold tracking-tight leading-tight text-black-900 dark:text-white-900">
                  {post.title}
                </h1>
                <div className="mt-3 flex flex-wrap items-center gap-2.5 font-mono text-xs text-black-700 dark:text-white-500">
                  <time dateTime={post.date}>{formatPostDate(post.date)}</time>
                  <span>·</span>
                  <span>{post.readMin} min read</span>
                  <span>·</span>
                  <span>{post.words} words</span>
                </div>
                <div className="mt-3.5 flex flex-wrap gap-2">
                  {post.tags.map((tag) => (
                    <span
                      key={tag}
                      className={`blog-tag-pill ${getTagToneClass(tag)}`}
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </header>

              <div
                className="blog-prose"
                dangerouslySetInnerHTML={{ __html: html }}
              />

              <nav
                aria-label="Post navigation"
                className="mt-12 pt-6 border-t border-dashed border-white-700/50 dark:border-white-300 grid grid-cols-1 sm:grid-cols-2 gap-4"
              >
                {prev ? (
                  <Link
                    href={`/blog/${prev.slug}/`}
                    className="group block text-left"
                  >
                    <span className="block text-xs text-black-700 dark:text-white-500 mb-1">
                      &larr; Previous post
                    </span>
                    <span className="text-sm font-semibold text-black-900 dark:text-white-900 group-hover:text-blue-700 transition-colors">
                      {prev.title}
                    </span>
                  </Link>
                ) : (
                  <span />
                )}
                {next ? (
                  <Link
                    href={`/blog/${next.slug}/`}
                    className="group block sm:text-right"
                  >
                    <span className="block text-xs text-black-700 dark:text-white-500 mb-1">
                      Next post &rarr;
                    </span>
                    <span className="text-sm font-semibold text-black-900 dark:text-white-900 group-hover:text-blue-700 transition-colors">
                      {next.title}
                    </span>
                  </Link>
                ) : (
                  <span />
                )}
              </nav>
            </article>

            {toc.length > 0 ? (
              <aside
                className="blog-toc hidden lg:block"
                aria-label="On this page"
              >
                <p className="flex items-center gap-2 text-xs font-semibold text-black-700 dark:text-white-700 mb-3">
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <path d="M4 6h16M4 12h10M4 18h14" />
                  </svg>
                  On this page
                </p>
                <ul>
                  {toc.map((item) => (
                    <li key={item.id}>
                      <a href={`#${item.id}`} className={`depth-${item.depth}`}>
                        {item.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </aside>
            ) : null}
          </div>
        </Container>
      </main>
      <Footer />
    </div>
  );
}
