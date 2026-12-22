import { Container } from "components/Container";
import { Footer } from "components/Footer";
import { Header } from "components/Header";
import type { Metadata } from "next";
import Link from "next/link";

const siteUrl = "https://tarunsingh.dev";
const pageUrl = `${siteUrl}/resume/`;
const ogImageUrl = `${siteUrl}/og-image.png`;
const pageTitle = "Resume — Senior Software Engineer (AI & Full Stack)";
const fullTitle = `${pageTitle} | Tarun Singh`;
const pageDescription =
  "Resume of Tarun Singh (tarun7singh), Senior Software Engineer at Criteria Corp. Experience across AI systems (AWS Bedrock, LangChain, MCP), TypeScript, React, Node.js, and Laravel.";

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
      dateModified: "2026-12-22",
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${pageUrl}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Tarun Singh", item: `${siteUrl}/` },
        { "@type": "ListItem", position: 2, name: "Resume", item: pageUrl },
      ],
    },
  ],
};

const experience = [
  {
    role: "Senior Software Engineer",
    company: "Criteria Corp",
    period: "Feb 2025 – Present",
    stack: "TypeScript · React · Node.js · PHP/Laravel · AWS Bedrock · LangChain · MCP",
    bullets: [
      "Building production AI systems and full-stack products across backend, frontend, and agentic workflows.",
      "Worked on Coach Bo, a production agentic AI coaching assistant combining AWS Bedrock, LangChain, and MCP tools with identity and hallucination safeguards.",
    ],
  },
  {
    role: "Senior Full Stack Web Developer",
    company: "RBC, Canada",
    period: "Dec 2023 – Feb 2025",
    stack: "React · TypeScript · Node.js · GraphQL · AWS · MongoDB · PostgreSQL · OpenShift · Kubernetes",
    bullets: [
      "Led development of advisor and client-facing applications for a wealth management platform serving over 50,000 daily users.",
      "Orchestrated migration of over 30 microservices to OpenShift Container Platform on OCI.",
      "Architected automated troubleshooting tools with React and MongoDB, increasing support efficiency by over 25% and cutting average resolution times by 40%.",
      "Spearheaded LLM R&D including document summarization and a proof-of-concept advisor chatbot.",
    ],
  },
  {
    role: "Full Stack Web Developer",
    company: "SOTI Inc, Canada",
    period: "Jan 2023 – Aug 2023",
    stack: "React · TypeScript · Node.js · Apollo GraphQL · AWS · MongoDB · MySQL",
    bullets: [
      "Enhanced iOS MobiControl products and contributed to key feature design and implementation.",
      "Built a QR code enrollment feature simplifying iOS onboarding, increasing successful Apple device enrollments by 25%.",
      "Explored Generative AI use cases to streamline client onboarding workflows.",
    ],
  },
  {
    role: "Full Stack Web Developer",
    company: "Basebuild, California, USA",
    period: "May 2022 – May 2023",
    stack: "Next.js · React · TypeScript · Node.js · Apollo GraphQL · AWS · MongoDB · MySQL",
    bullets: [
      "Built features for a construction finance management platform including PDF generation and hierarchical data visualization.",
      "Migrated the backend from JavaScript to TypeScript to resolve critical bugs and improve maintainability.",
      "Parallelized CI/CD pipelines, cutting deployment time from 10 minutes to 2.5 minutes.",
    ],
  },
  {
    role: "Full Stack Web Developer",
    company: "Neuravue, Canada",
    period: "Mar 2022 – Aug 2023",
    stack: "React · TypeScript · Node.js · GraphQL · Jetson Nano · MongoDB",
    bullets: [
      "Enhanced a real-time CCTV analytics platform powered by AI and ML models.",
      "Implemented real-time event notifications for web and mobile clients for critical safety incidents.",
      "Contributed to core MVP development across frontend and backend.",
    ],
  },
  {
    role: "Full Stack Web Developer",
    company: "Kisan Network, New Delhi, India",
    period: "Aug 2020 – Aug 2021",
    stack: "React · Redux · Node.js · GitHub Actions · AWS · MongoDB · MySQL",
    bullets: [
      "Improved performance and scalability of a multi-lingual agricultural marketplace platform.",
      "Decoupled invoice generation and scraping into AWS serverless functions, cutting response time by 2 seconds and peak RAM usage by 2 GB per service.",
      "Implemented zero-downtime deployments with GitHub Actions and Google App Engine.",
    ],
  },
  {
    role: "Software Engineer",
    company: "Dockendale Ship Management, Mumbai",
    period: "Dec 2018 – Dec 2019",
    stack: "HTML · CSS · React · TypeScript · MySQL",
    bullets: [
      "Built a daily operational reporting system improving ship management decision-making efficiency by 15%.",
      "Created a Chrome extension to streamline data entry, reducing manual effort by roughly 30%.",
    ],
  },
];

const skillGroups = [
  { label: "Languages & Frameworks", items: "TypeScript, JavaScript, React, Next.js, Node.js, Express, PHP, Laravel, Python, Vite, TanStack Query" },
  { label: "AI & Agentic Systems", items: "AWS Bedrock, LangChain, Model Context Protocol (MCP), LLM Guardrails" },
  { label: "Data & Infrastructure", items: "MySQL, PostgreSQL, MongoDB, Redis, Docker, AWS, Google Cloud, OpenShift, Kubernetes, GitHub Actions" },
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
    type: "profile",
    locale: "en_US",
    url: pageUrl,
    title: fullTitle,
    description: pageDescription,
    siteName: "Tarun Singh",
    images: [{ url: ogImageUrl, width: 1200, height: 630, type: "image/png", alt: "Tarun Singh, Senior Software Engineer at Criteria Corp" }],
  },
  twitter: {
    card: "summary_large_image",
    site: "@tarun7singh",
    creator: "@tarun7singh",
    title: fullTitle,
    description: pageDescription,
    images: [{ url: ogImageUrl, alt: "Tarun Singh, Senior Software Engineer at Criteria Corp" }],
  },
};

export default function ResumePage() {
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
            / <span className="text-black-900 dark:text-white-900">Resume</span>
          </nav>

          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-white-700/40 dark:border-white-300 pb-8">
            <div>
              <h1 className="text-4xl font-bold text-black-900 dark:text-white-900 md:text-5xl">
                Tarun Singh
              </h1>
              <p className="mt-2 text-lg text-black-700 dark:text-white-700">
                Senior Software Engineer at Criteria Corp · India
              </p>
              <p className="mt-2 text-sm text-black-700 dark:text-white-500">
                <a href="mailto:hello@tarunsingh.dev" className="text-blue-700 hover:underline">
                  hello@tarunsingh.dev
                </a>{" "}
                ·{" "}
                <a href="https://github.com/tarun7singh" target="_blank" rel="noopener noreferrer" className="text-blue-700 hover:underline">
                  github.com/tarun7singh
                </a>{" "}
                ·{" "}
                <a href="https://www.linkedin.com/in/tarun7singh/" target="_blank" rel="noopener noreferrer" className="text-blue-700 hover:underline">
                  linkedin.com/in/tarun7singh
                </a>
              </p>
            </div>
            <a
              href="/Resume.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md bg-[#2347c9] px-5 py-2.5 text-sm font-medium text-white-900 transition-opacity hover:opacity-90"
            >
              Download PDF
            </a>
          </div>

          <section className="mt-10" aria-labelledby="summary-heading">
            <h2 id="summary-heading" className="text-2xl font-bold text-black-900 dark:text-white-900">
              Summary
            </h2>
            <p className="mt-3 text-base leading-7 text-black-700 dark:text-white-700">
              Senior Software Engineer building production AI systems and
              full-stack web products with TypeScript, React, Next.js, Node.js,
              PHP/Laravel, AWS Bedrock, LangChain, and Model Context Protocol
              (MCP). Experienced taking products from ideation through cloud
              deployment across enterprise fintech, B2B SaaS, and open source.
            </p>
          </section>

          <section className="mt-10" aria-labelledby="exp-heading">
            <h2 id="exp-heading" className="text-2xl font-bold text-black-900 dark:text-white-900">
              Work Experience
            </h2>
            <div className="mt-6 space-y-8">
              {experience.map((job) => (
                <article
                  key={`${job.company}-${job.period}`}
                  className="border-l-2 border-white-700 dark:border-white-300 pl-6"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="text-xl font-bold text-black-900 dark:text-white-900">
                      {job.role} — {job.company}
                    </h3>
                    <span className="text-sm text-black-700 dark:text-white-500">
                      {job.period}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-blue-700">
                    {job.stack}
                  </p>
                  <ul className="mt-3 list-disc pl-5 space-y-1.5 text-base leading-7 text-black-700 dark:text-white-700">
                    {job.bullets.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </section>

          <section className="mt-10" aria-labelledby="skills-resume-heading">
            <h2 id="skills-resume-heading" className="text-2xl font-bold text-black-900 dark:text-white-900">
              Technical Skills
            </h2>
            <div className="mt-4 grid gap-4 md:grid-cols-3">
              {skillGroups.map((group) => (
                <div
                  key={group.label}
                  className="rounded-lg border border-white-700/40 dark:border-white-300 p-4 dark:bg-gray-900"
                >
                  <h3 className="text-sm font-bold uppercase tracking-wider text-blue-700">
                    {group.label}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-black-700 dark:text-white-700">
                    {group.items}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-10" aria-labelledby="projects-resume-heading">
            <h2 id="projects-resume-heading" className="text-2xl font-bold text-black-900 dark:text-white-900">
              Selected Projects &amp; Open Source
            </h2>
            <ul className="mt-4 list-disc pl-5 space-y-2 text-base leading-7 text-black-700 dark:text-white-700">
              <li>
                <Link href="/projects/coach-bo/" className="text-blue-700 hover:underline font-medium">
                  Coach Bo
                </Link>{" "}
                — Production agentic AI coaching assistant built with AWS Bedrock, LangChain, and MCP.
              </li>
              <li>
                <Link href="/projects/flag-guard/" className="text-blue-700 hover:underline font-medium">
                  Flag Guard
                </Link>{" "}
                — Privacy-first VPN &amp; IP Location Verifier browser extension for Chrome and Firefox.
              </li>
              <li>
                <Link href="/open-source/" className="text-blue-700 hover:underline font-medium">
                  Open Source Contributions
                </Link>{" "}
                — Merged pull requests across Uptime Kuma, Shields.io, freeCodeCamp, and personal tools.
              </li>
            </ul>
          </section>

          <section className="mt-10" aria-labelledby="education-heading">
            <h2 id="education-heading" className="text-2xl font-bold text-black-900 dark:text-white-900">
              Education
            </h2>
            <div className="mt-4 space-y-4 text-base text-black-700 dark:text-white-700">
              <div>
                <h3 className="font-bold text-black-900 dark:text-white-900">
                  Lambton College — Computer Software and Database Development
                </h3>
                <p className="text-sm dark:text-white-500">
                  Sep 2021 – Apr 2023 · GPA: 3.6
                </p>
              </div>
              <div>
                <h3 className="font-bold text-black-900 dark:text-white-900">
                  Indian Maritime University — Bachelor of Technology (B.Tech.)
                </h3>
                <p className="text-sm dark:text-white-500">
                  Aug 2014 – May 2018
                </p>
              </div>
            </div>
          </section>
        </Container>
      </main>
      <Footer />
    </>
  );
}
