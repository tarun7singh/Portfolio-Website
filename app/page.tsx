import {
  Contact,
  Experience,
  Footer,
  Header,
  Hero,
  OpenSource,
  Projects,
  Skills,
} from "components";
import { LatestWriting } from "components/LatestWriting";
import { getOpenSourceContributions } from "lib/oss";

const siteUrl = "https://tarunsingh.dev/";

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${siteUrl}#website`,
      url: siteUrl,
      name: "Tarun Singh",
      description:
        "Portfolio of Tarun Singh, a Senior Software Engineer building production AI systems and full-stack products.",
      inLanguage: "en-US",
      publisher: { "@id": `${siteUrl}#person` },
    },
    {
      "@type": "Person",
      "@id": `${siteUrl}#person`,
      name: "Tarun Singh",
      alternateName: "tarun7singh",
      url: siteUrl,
      image: `${siteUrl}images/me.webp`,
      jobTitle: "Senior Software Engineer",
      address: {
        "@type": "PostalAddress",
        addressCountry: "IN",
      },
      worksFor: {
        "@type": "Organization",
        name: "Criteria Corp",
        url: "https://www.criteriacorp.com",
      },
      description:
        "Senior Software Engineer building production AI systems and full-stack products with TypeScript, React, Node.js, Laravel, and AWS Bedrock.",
      email: "mailto:hello@tarunsingh.dev",
      sameAs: [
        "https://github.com/tarun7singh",
        "https://www.linkedin.com/in/tarun7singh/",
        "https://twitter.com/tarun7singh",
      ],
      knowsAbout: [
        "Artificial Intelligence",
        "Agentic AI",
        "AWS Bedrock",
        "LangChain",
        "Model Context Protocol",
        "TypeScript",
        "React",
        "Next.js",
        "Node.js",
        "PHP",
        "Laravel",
        "MySQL",
        "Redis",
        "Docker",
        "TanStack Query",
        "Vite",
      ],
    },
    {
      "@type": "ProfilePage",
      "@id": `${siteUrl}#profilepage`,
      url: siteUrl,
      name: "Tarun Singh | Senior Software Engineer at Criteria Corp",
      inLanguage: "en-US",
      isPartOf: { "@id": `${siteUrl}#website` },
      mainEntity: { "@id": `${siteUrl}#person` },
      dateModified: "2026-12-22",
    },
  ],
};

export default async function HomePage() {
  const contributions = await getOpenSourceContributions();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <Header />
      <main id="content">
        <Hero />
        <Experience />
        <Projects />
        <LatestWriting />
        <Skills />
        <OpenSource contributions={contributions} />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
