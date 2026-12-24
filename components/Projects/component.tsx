import { Container, Section } from "components";
import Link from "next/link";
import { FC } from "react";
import { FaArrowUpRightFromSquare, FaGithub } from "react-icons/fa6";

const supportingProjects = [
  {
    title: "Flag Guard",
    subtitle: "VPN & IP Location Verifier browser extension",
    description:
      "A lightweight, privacy-focused browser extension for Chrome and Firefox that displays the country flag of your public IP directly in the toolbar.",
    technologies: "JavaScript · Browser Extension · Privacy-first",
    href: "/projects/flag-guard/",
    internal: true,
    icon: <FaArrowUpRightFromSquare aria-hidden="true" />,
  },
  {
    title: "Monitoring and Scraping API",
    subtitle: "Personal monitoring and scraping service",
    description:
      "A backend service for monitoring websites and running scheduled scraping jobs with a focus on dependable, repeatable automation.",
    technologies: "Node.js · TypeScript · REST API",
    href: "https://github.com/tarun7singh/website-api",
    internal: false,
    icon: <FaGithub aria-hidden="true" />,
  },
  {
    title: "Visa Appointment Checker",
    subtitle: "Appointment availability tracker",
    description:
      "An automation tool that checks appointment availability and helps reduce the manual effort involved in finding an open slot.",
    technologies: "JavaScript · Automation",
    href: "https://github.com/tarun7singh/visa-appointment-checker",
    internal: false,
    icon: <FaGithub aria-hidden="true" />,
  },
];

const cardClassName =
  "group block rounded-xl border border-gray-700 bg-white p-6 transition-all duration-200 hover:-translate-y-1 hover:border-blue-900 dark:border-white-300 dark:bg-gray-900";

export const Projects: FC = () => {
  return (
    <Section
      id="projects"
      className="md:mt-20 mt-14"
      title={"Projects"}
      description={
        "Selected products and experiments I have built or helped ship."
      }
    >
      <Container className="mt-8">
        <div className="grid gap-5 md:grid-cols-2">
          <article className="relative overflow-hidden rounded-xl border border-[#2347c9] bg-[#2347c9] p-6 text-white-900 transition-transform duration-200 hover:-translate-y-1 md:col-span-2 md:p-8">
            <div className="absolute -right-16 -top-20 h-48 w-48 rounded-full border border-white-900 opacity-10" />
            <div className="absolute -bottom-24 right-20 h-56 w-56 rounded-full border border-white-900 opacity-10" />
            <div className="relative grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
              <div>
                <p className="mb-5 text-sm font-medium uppercase tracking-[0.2em] text-white-900 whitespace-nowrap">
                  Featured project · 01
                </p>
                <h3 className="text-3xl font-bold md:text-4xl">Coach Bo</h3>
                <p className="mt-2 text-lg font-medium text-[#e5e7eb]">
                  Production agentic AI coaching assistant
                </p>
                <p className="mt-5 max-w-2xl text-base leading-7 text-[#e5e7eb] md:text-lg">
                  A multi-turn AI system combining AWS Bedrock, LangChain, and
                  MCP tools to deliver grounded coaching conversations with
                  identity and hallucination safeguards.
                </p>
              </div>
              <div className="md:min-w-52">
                <p className="mb-3 text-sm font-medium uppercase tracking-[0.15em] text-[#e5e7eb]">
                  Built with
                </p>
                <div className="flex flex-wrap gap-2">
                  {["AWS Bedrock", "LangChain", "MCP", "TypeScript"].map(
                    (technology) => (
                      <span
                        key={technology}
                        className="rounded-full border border-[#e5e7eb]/70 px-3 py-1 text-sm text-white-900"
                      >
                        {technology}
                      </span>
                    )
                  )}
                </div>
                <div className="mt-6 flex flex-wrap items-center gap-4">
                  <Link
                    href="/projects/coach-bo/"
                    className="inline-flex items-center gap-2 text-sm font-medium text-white-900 underline decoration-white-900/70 underline-offset-4 transition-opacity hover:opacity-80"
                  >
                    Read overview &rarr;
                  </Link>
                  <a
                    href="https://www.criteriacorp.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-medium text-[#e5e7eb] underline decoration-[#e5e7eb]/60 underline-offset-4 transition-opacity hover:opacity-80"
                  >
                    Criteria Corp{" "}
                    <FaArrowUpRightFromSquare aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </article>

          <div className="grid gap-5 md:col-span-2 md:grid-cols-3">
          {supportingProjects.map((project, index) => {
            const content = (
              <>
                <div className="flex items-start justify-between gap-4">
                  <p className="text-sm font-medium uppercase tracking-[0.15em] text-black-700 dark:text-white-500">
                    {`0${index + 2}`} /{" "}
                    {project.internal ? "Browser extension" : "Personal project"}
                  </p>
                  <span className="text-black-700 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1 dark:text-white-700">
                    {project.icon}
                  </span>
                </div>
                <h3 className="mt-8 text-xl font-bold text-black-900 dark:text-white-900">
                  {project.title}
                </h3>
                <p className="mt-2 text-base font-medium text-black-700 dark:text-white-700">
                  {project.subtitle}
                </p>
                <p className="mt-4 text-base leading-7 text-black-700 dark:text-white-700">
                  {project.description}
                </p>
                <p className="mt-6 text-sm font-medium text-black-700 dark:text-white-500">
                  {project.technologies}
                </p>
              </>
            );

            return project.internal ? (
              <Link
                key={project.title}
                href={project.href}
                className={cardClassName}
              >
                {content}
              </Link>
            ) : (
              <a
                key={project.title}
                href={project.href}
                target="_blank"
                rel="noopener noreferrer"
                className={cardClassName}
              >
                {content}
              </a>
            );
          })}
          </div>
        </div>
      </Container>
    </Section>
  );
};
