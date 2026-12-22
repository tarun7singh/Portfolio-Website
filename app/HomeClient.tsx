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

export function HomeClient() {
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
