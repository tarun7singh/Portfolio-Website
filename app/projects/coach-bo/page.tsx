import { Container } from "components/Container";
import { Footer } from "components/Footer";
import { Header } from "components/Header";
import type { Metadata } from "next";
import Link from "next/link";

const siteUrl = "https://tarunsingh.dev";
const pageUrl = `${siteUrl}/projects/coach-bo/`;
const ogImageUrl = `${siteUrl}/og-image.png`;
const pageTitle = "Coach Bo — Agentic AI Coaching Assistant";
const fullTitle = `${pageTitle} | Tarun Singh`;
const pageDescription =
  "Overview of Coach Bo, a production agentic AI coaching assistant built with AWS Bedrock, LangChain, Model Context Protocol (MCP), and TypeScript at Criteria Corp.";

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${pageUrl}#webpage`,
      url: pageUrl,
      name: fullTitle,
      description: pageDescription,
      inLanguage: "en-US",
      isPartOf: { "@id": `${siteUrl}/#website` },
      breadcrumb: { "@id": `${pageUrl}#breadcrumb` },
      about: { "@id": `${siteUrl}/#person` },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${pageUrl}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Tarun Singh", item: `${siteUrl}/` },
        { "@type": "ListItem", position: 2, name: "Projects", item: `${siteUrl}/#projects` },
        { "@type": "ListItem", position: 3, name: "Coach Bo", item: pageUrl },
      ],
    },
  ],
};

const pillars = [
  {
    title: "Multi-Turn Agentic Workflows",
    detail:
      "Orchestrates conversational coaching flows using LangChain and AWS Bedrock foundation models.",
  },
  {
    title: "MCP Tool Integration",
    detail:
      "Uses Model Context Protocol (MCP) tools to ground responses in structured context and actions.",
  },
  {
    title: "Identity & Hallucination Safeguards",
    detail:
      "Applies guardrails around identity consistency and factual grounding for reliable production use.",
  },
];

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
    type: "article",
    locale: "en_US",
    url: pageUrl,
    title: fullTitle,
    description: pageDescription,
    siteName: "Tarun Singh",
    images: [{ url: ogImageUrl, width: 1200, height: 630, type: "image/png", alt: "Coach Bo — Production agentic AI coaching assistant" }],
  },
  twitter: {
    card: "summary_large_image",
    site: "@tarun7singh",
    creator: "@tarun7singh",
    title: fullTitle,
    description: pageDescription,
    images: [{ url: ogImageUrl, alt: "Coach Bo — Production agentic AI coaching assistant" }],
  },
};

export default function CoachBoPage() {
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
            /{" "}
            <Link href="/#projects" className="text-blue-700 hover:underline">
              Projects
            </Link>{" "}
            / <span className="text-black-900 dark:text-white-900">Coach Bo</span>
          </nav>

          <p className="text-sm font-medium uppercase tracking-[0.2em] text-blue-700">
            Featured Project · Criteria Corp
          </p>
          <h1 className="mt-3 text-4xl font-bold text-black-900 dark:text-white-900 md:text-5xl">
            Coach Bo — Production Agentic AI Coaching Assistant
          </h1>
          <p className="mt-4 text-lg leading-8 text-black-700 dark:text-white-700">
            Coach Bo is a production multi-turn AI system combining AWS Bedrock,
            LangChain, and Model Context Protocol (MCP) tools to deliver
            grounded coaching conversations with identity and hallucination
            safeguards.
          </p>

          <div className="mt-6 flex flex-wrap gap-2">
            {["AWS Bedrock", "LangChain", "MCP", "TypeScript"].map((tech) => (
              <span
                key={tech}
                className="rounded-full border border-white-700 dark:border-white-300 px-3 py-1 text-sm font-medium text-black-900 dark:text-white-700"
              >
                {tech}
              </span>
            ))}
          </div>

          <section className="mt-12" aria-labelledby="cb-pillars">
            <h2 id="cb-pillars" className="text-2xl font-bold text-black-900 dark:text-white-900">
              System Focus Areas
            </h2>
            <div className="mt-5 grid gap-4 md:grid-cols-3">
              {pillars.map((pillar) => (
                <div
                  key={pillar.title}
                  className="rounded-xl border border-white-700/40 dark:border-white-300 p-5 dark:bg-gray-900"
                >
                  <h3 className="text-lg font-bold text-black-900 dark:text-white-900">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-base leading-6 text-black-700 dark:text-white-700">
                    {pillar.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <div className="mt-12 flex flex-wrap gap-4">
            <a
              href="https://www.criteriacorp.com"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md bg-[#2347c9] px-5 py-2.5 text-sm font-medium text-white-900 transition-opacity hover:opacity-90"
            >
              About Criteria Corp
            </a>
            <Link
              href="/blog/agentic-ai-guardrails-bedrock-langchain-mcp/"
              className="rounded-md border border-gray-700 dark:border-white-300 px-5 py-2.5 text-sm font-medium text-black-900 dark:text-white-900 hover:border-blue-700 transition-colors"
            >
              Read engineering notes
            </Link>
            <Link
              href="/resume/"
              className="rounded-md border border-gray-700 dark:border-white-300 px-5 py-2.5 text-sm font-medium text-black-900 dark:text-white-900 hover:border-blue-700 transition-colors"
            >
              View full resume
            </Link>
          </div>
        </Container>
      </main>
      <Footer />
    </>
  );
}
