import { Container } from "components/Container";
import { Footer } from "components/Footer";
import { Header } from "components/Header";
import type { Metadata } from "next";
import Link from "next/link";

const siteUrl = "https://tarunsingh.dev";
const pageUrl = `${siteUrl}/projects/flag-guard/`;
const ogImageUrl = `${siteUrl}/og-image.png`;
const pageTitle = "Flag Guard — VPN & IP Location Verifier";
const fullTitle = `${pageTitle} | Tarun Singh`;
const pageDescription =
  "Flag Guard is a lightweight, privacy-focused Chrome and Firefox browser extension by Tarun Singh that displays the country flag of your public IP directly in the toolbar.";

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "SoftwareApplication",
      "@id": `${pageUrl}#app`,
      name: "Flag Guard - VPN & IP Location Verifier",
      applicationCategory: "BrowserApplication",
      operatingSystem: "Chrome, Firefox",
      description: pageDescription,
      url: pageUrl,
      author: { "@id": `${siteUrl}/#person` },
      codeRepository: "https://github.com/tarun7singh/Country-Flag",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${pageUrl}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Tarun Singh", item: `${siteUrl}/` },
        { "@type": "ListItem", position: 2, name: "Projects", item: `${siteUrl}/#projects` },
        { "@type": "ListItem", position: 3, name: "Flag Guard", item: pageUrl },
      ],
    },
  ],
};

const features = [
  {
    title: "At-a-Glance VPN Check",
    detail: "Displays the country flag matching your current public IP directly in the browser toolbar.",
  },
  {
    title: "Automatic 60-Second Refresh",
    detail: "Periodically re-checks your IP location in the background so changes don't go unnoticed.",
  },
  {
    title: "Network Change Detection",
    detail: "Immediately re-verifies your IP address after network switches or reconnects.",
  },
  {
    title: "Manual Refresh",
    detail: "Click the toolbar icon anytime for an on-demand IP location check.",
  },
  {
    title: "Lightweight & Private",
    detail: "No user accounts, no analytics, no remote servers, and no permanent storage of location data.",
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
    type: "website",
    locale: "en_US",
    url: pageUrl,
    title: fullTitle,
    description: pageDescription,
    siteName: "Tarun Singh",
    images: [{ url: ogImageUrl, width: 1200, height: 630, type: "image/png", alt: "Flag Guard VPN & IP Location Verifier" }],
  },
  twitter: {
    card: "summary_large_image",
    site: "@tarun7singh",
    creator: "@tarun7singh",
    title: fullTitle,
    description: pageDescription,
    images: [{ url: ogImageUrl, alt: "Flag Guard VPN & IP Location Verifier" }],
  },
};

export default function FlagGuardPage() {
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
            / <span className="text-black-900 dark:text-white-900">Flag Guard</span>
          </nav>

          <p className="text-sm font-medium uppercase tracking-[0.2em] text-blue-700">
            Browser Extension · Chrome &amp; Firefox
          </p>
          <h1 className="mt-3 text-4xl font-bold text-black-900 dark:text-white-900 md:text-5xl">
            Flag Guard — VPN &amp; IP Location Verifier
          </h1>
          <p className="mt-4 text-lg leading-8 text-black-700 dark:text-white-700">
            Instantly confirm whether your VPN is active and routing traffic
            through the country you expect. Flag Guard checks your public IP
            location and displays the corresponding country flag directly in
            your browser toolbar.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <a
              href="https://github.com/tarun7singh/Country-Flag"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md bg-[#2347c9] px-5 py-2.5 text-sm font-medium text-white-900 transition-opacity hover:opacity-90"
            >
              View source on GitHub
            </a>
            <Link
              href="/blog/flag-guard-zero-tracking-vpn-extension/"
              className="rounded-md border border-gray-700 dark:border-white-300 px-5 py-2.5 text-sm font-medium text-black-900 dark:text-white-900 hover:border-blue-700 transition-colors"
            >
              Read build notes
            </Link>
            <Link
              href="/flag-guard/privacy/"
              className="rounded-md border border-gray-700 dark:border-white-300 px-5 py-2.5 text-sm font-medium text-black-900 dark:text-white-900 hover:border-blue-700 transition-colors"
            >
              Privacy Policy
            </Link>
          </div>

          <section className="mt-12" aria-labelledby="fg-features">
            <h2 id="fg-features" className="text-2xl font-bold text-black-900 dark:text-white-900">
              Key Features
            </h2>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {features.map((feature) => (
                <div
                  key={feature.title}
                  className="rounded-xl border border-white-700/40 dark:border-white-300 p-5 dark:bg-gray-900"
                >
                  <h3 className="text-lg font-bold text-black-900 dark:text-white-900">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-base leading-6 text-black-700 dark:text-white-700">
                    {feature.detail}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="mt-12" aria-labelledby="fg-privacy">
            <h2 id="fg-privacy" className="text-2xl font-bold text-black-900 dark:text-white-900">
              Privacy &amp; Permissions
            </h2>
            <p className="mt-3 text-base leading-7 text-black-700 dark:text-white-700">
              Flag Guard queries public IP geolocation providers (
              <strong>ipapi.co</strong> and <strong>ipinfo.io</strong> as a
              backup) solely to determine the country flag to display. It uses
              only <code>activeTab</code>, <code>alarms</code>, and host
              permissions for those lookup endpoints—with zero tracking, zero
              accounts, and zero remote storage. Read the full{" "}
              <Link href="/flag-guard/privacy/" className="text-blue-700 hover:underline">
                Flag Guard Privacy Policy
              </Link>
              .
            </p>
          </section>

          <section className="mt-12" aria-labelledby="fg-use-cases">
            <h2 id="fg-use-cases" className="text-2xl font-bold text-black-900 dark:text-white-900">
              Common Use Cases
            </h2>
            <ul className="mt-4 list-disc pl-6 space-y-2 text-base leading-7 text-black-700 dark:text-white-700">
              <li>Confirming a VPN connection is active and routed through the intended region.</li>
              <li>Spot-checking remote work or travel IP exit countries at a glance.</li>
              <li>Testing proxy servers and exit nodes during development or security checks.</li>
            </ul>
          </section>
        </Container>
      </main>
      <Footer />
    </>
  );
}
