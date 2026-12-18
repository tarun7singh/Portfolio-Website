import "styles/index.css";

import type { Metadata, Viewport } from "next";
import { Rubik, Tangerine } from "next/font/google";
import type { ReactNode } from "react";

import { ClientLayout } from "./ClientLayout";

const siteUrl = "https://tarunsingh.dev";

const rubik = Rubik({
  subsets: ["latin"],
  weight: ["300", "400", "500", "700"],
  variable: "--font-rubik",
  display: "swap",
});

const tangerine = Tangerine({
  subsets: ["latin"],
  weight: ["700"],
  variable: "--font-tangerine",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Tarun Singh | Senior Software Engineer | AI and Full Stack",
  description:
    "Tarun Singh is a Senior Software Engineer building production AI systems and full-stack products with TypeScript, React, Node.js, Laravel, and AWS Bedrock.",
  alternates: {
    canonical: siteUrl,
  },
  authors: [{ name: "Tarun Singh" }],
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: "website",
    locale: "en",
    url: siteUrl,
    siteName: "Tarun Singh",
    title: "Tarun Singh | Senior Software Engineer",
    description:
      "Production AI systems and full-stack products built with TypeScript, React, Node.js, Laravel, and AWS Bedrock.",
    images: [
      {
        url: `${siteUrl}/og.png`,
        width: 980,
        height: 771,
        type: "image/png",
        alt: "Tarun Singh, Senior Software Engineer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@tarun7singh",
    creator: "@tarun7singh",
    title: "Tarun Singh | Senior Software Engineer",
    description:
      "Production AI systems and full-stack products built with TypeScript, React, Node.js, Laravel, and AWS Bedrock.",
    images: [`${siteUrl}/og.png`],
  },
  icons: {
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
    icon: [
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    other: [
      {
        rel: "mask-icon",
        url: "/safari-pinned-tab.svg",
        color: "#5bbad5",
      },
    ],
  },
  manifest: "/site.webmanifest",
  other: {
    "msapplication-TileColor": "#da532c",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  name: "Tarun Singh | Senior Software Engineer",
  url: siteUrl,
  mainEntity: {
    "@type": "Person",
    name: "Tarun Singh",
    url: siteUrl,
    image: `${siteUrl}/images/me.webp`,
    jobTitle: "Senior Software Engineer",
    worksFor: {
      "@type": "Organization",
      name: "Criteria Corp",
      url: "https://www.criteriacorp.com",
    },
    description:
      "Senior Software Engineer building production AI systems and full-stack products.",
    sameAs: [
      "https://github.com/tarun7singh",
      "https://www.linkedin.com/in/tarun7singh/",
      "https://twitter.com/tarun7singh",
    ],
    knowsAbout: [
      "Artificial intelligence",
      "Agentic AI",
      "AWS Bedrock",
      "LangChain",
      "Model Context Protocol",
      "TypeScript",
      "React",
      "Node.js",
      "PHP",
      "Laravel",
    ],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${rubik.variable} ${tangerine.variable}`}
    >
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}
