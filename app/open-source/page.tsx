import { Container } from "components/Container";
import { Footer } from "components/Footer";
import { Header } from "components/Header";
import { getOpenSourceContributions } from "lib/oss";
import type { Metadata } from "next";
import Link from "next/link";
import { FaGithub } from "react-icons/fa";
import { GoGitMerge } from "react-icons/go";

const siteUrl = "https://tarunsingh.dev";
const pageUrl = `${siteUrl}/open-source/`;
const ogImageUrl = `${siteUrl}/og-image.png`;
const pageTitle = "Open Source Contributions";
const fullTitle = `${pageTitle} | Tarun Singh`;
const pageDescription =
  "Merged open source pull requests by Tarun Singh (tarun7singh) across Uptime Kuma, Shields.io, freeCodeCamp, and developer tools.";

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
        { "@type": "ListItem", position: 2, name: "Open Source", item: pageUrl },
      ],
    },
  ],
};

export const metadata: Metadata = {
  title: pageTitle,
  description: pageDescription,
  alternates: { canonical: pageUrl },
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
    images: [{ url: ogImageUrl, width: 1200, height: 630, type: "image/png", alt: "Tarun Singh Open Source Contributions" }],
  },
  twitter: {
    card: "summary_large_image",
    site: "@tarun7singh",
    creator: "@tarun7singh",
    title: fullTitle,
    description: pageDescription,
    images: [{ url: ogImageUrl, alt: "Tarun Singh Open Source Contributions" }],
  },
};

function formatDate(value: Date | string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

export default async function OpenSourcePage() {
  const contributions = await getOpenSourceContributions();
  const repoNames = Object.keys(contributions);
  const totalPrs = repoNames.reduce(
    (sum, name) => sum + (contributions[name]?.length || 0),
    0
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <Header />
      <main id="content" className="pt-28 md:pt-32">
        <Container className="max-w-4xl">
          <nav aria-label="Breadcrumb" className="mb-6 text-sm text-black-700 dark:text-white-500">
            <Link href="/" className="text-blue-700 hover:underline">
              Home
            </Link>{" "}
            / <span className="text-black-900 dark:text-white-900">Open Source</span>
          </nav>

          <h1 className="text-4xl font-bold text-black-900 dark:text-white-900 md:text-5xl">
            Open Source Contributions
          </h1>
          <p className="mt-4 text-base md:text-lg leading-7 text-black-700 dark:text-white-700">
            {totalPrs > 0
              ? `${totalPrs} merged pull requests across ${repoNames.length} repositories, automatically synced from GitHub.`
              : "Merged pull requests by Tarun Singh across open source repositories."}
          </p>
          <p className="mt-2 text-sm text-black-700 dark:text-white-500">
            Also see the write-up on{" "}
            <Link
              href="/blog/home-assistant-shinemonitor-solar-integration/"
              className="text-blue-700 hover:underline"
            >
              ha-shinemonitor (Home Assistant solar integration)
            </Link>
            .
          </p>

          <div className="mt-10 space-y-8">
            {repoNames.map((repoName) => {
              const items = contributions[repoName] || [];
              if (!items.length) return null;
              return (
                <section
                  key={repoName}
                  className="rounded-xl border border-white-700/40 dark:border-white-300 p-6 dark:bg-gray-900"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="inline-flex items-center gap-2.5 text-xl font-bold text-black-900 dark:text-white-900">
                      <FaGithub aria-hidden="true" />
                      <a
                        href={items[0].repository_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-700 hover:underline"
                      >
                        {repoName}
                      </a>
                    </h2>
                    <span className="text-sm text-black-700 dark:text-white-500">
                      {items.length} merged {items.length === 1 ? "PR" : "PRs"}
                    </span>
                  </div>
                  <ul className="mt-4 space-y-2.5">
                    {items.map((pr) => (
                      <li
                        key={pr.url}
                        className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-base"
                      >
                        <a
                          href={pr.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-black-900 dark:text-white-700 hover:text-blue-700 transition-colors"
                        >
                          <GoGitMerge
                            aria-hidden="true"
                            className="shrink-0"
                            style={{ color: "#9054F5" }}
                          />
                          <span>{pr.title}</span>
                        </a>
                        {pr.merged_at ? (
                          <span className="text-xs text-black-700 dark:text-white-500 whitespace-nowrap">
                            {formatDate(pr.merged_at)}
                          </span>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
        </Container>
      </main>
      <Footer />
    </>
  );
}
