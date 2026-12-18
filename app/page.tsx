"use client";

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

export default function HomePage() {
  return (
    <>
      <Header />
      <main id="content">
        <Hero />
        <Skills />
        <OpenSource />
        <Experience />
        <Projects />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
