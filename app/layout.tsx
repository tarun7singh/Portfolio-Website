import "styles/index.css";

import type { Metadata, Viewport } from "next";
import { Rubik, Tangerine } from "next/font/google";
import type { ReactNode } from "react";

import { ClientLayout } from "./ClientLayout";

const siteUrl = "https://tarunsingh.dev";
const canonicalUrl = `${siteUrl}/`;
const ogImageUrl = `${siteUrl}/og-image.png`;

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
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#171a23" },
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
  ],
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Tarun Singh | Senior Software Engineer at Criteria Corp",
    template: "%s | Tarun Singh",
  },
  description:
    "Tarun Singh (tarun7singh) is a Senior Software Engineer at Criteria Corp building production AI systems (AWS Bedrock, LangChain, MCP) and full-stack apps.",
  alternates: {
    canonical: canonicalUrl,
  },
  authors: [{ name: "Tarun Singh", url: canonicalUrl }],
  creator: "Tarun Singh",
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
    url: canonicalUrl,
    siteName: "Tarun Singh",
    title: "Tarun Singh | Senior Software Engineer at Criteria Corp",
    description:
      "Tarun Singh (tarun7singh) builds production AI systems (AWS Bedrock, LangChain, MCP) and full-stack products at Criteria Corp.",
    images: [
      {
        url: ogImageUrl,
        width: 1200,
        height: 630,
        type: "image/png",
        alt: "Tarun Singh, Senior Software Engineer building production AI systems and full-stack products",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@tarun7singh",
    creator: "@tarun7singh",
    title: "Tarun Singh | Senior Software Engineer at Criteria Corp",
    description:
      "Tarun Singh (tarun7singh) builds production AI systems (AWS Bedrock, LangChain, MCP) and full-stack products at Criteria Corp.",
    images: [
      {
        url: ogImageUrl,
        alt: "Tarun Singh, Senior Software Engineer building production AI systems and full-stack products",
      },
    ],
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

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${rubik.variable} ${tangerine.variable}`}
    >
      <head>
        <link rel="me" href="https://github.com/tarun7singh" />
        <link rel="me" href="https://www.linkedin.com/in/tarun7singh/" />
        <link rel="me" href="https://twitter.com/tarun7singh" />
      </head>
      <body>
        <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}
