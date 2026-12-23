import { Container } from "components";
import Link from "next/link";
import { FC } from "react";

const footerLinks = [
  { href: "/blog/", label: "Blog" },
  { href: "/resume/", label: "Resume" },
  { href: "/open-source/", label: "Open Source" },
  { href: "/projects/coach-bo/", label: "Coach Bo" },
  { href: "/projects/flag-guard/", label: "Flag Guard" },
  { href: "/flag-guard/privacy/", label: "Privacy" },
  { href: "/rss.xml", label: "RSS" },
];

export const Footer: FC = () => {
  return (
    <footer className="w-full border-t border-white-700/30 dark:border-white-300/60 mt-16">
      <Container>
        <div className="py-8 flex flex-col items-center gap-4 text-sm font-light dark:text-white-700 text-black-700">
          <nav
            aria-label="Footer"
            className="flex flex-wrap justify-center gap-x-6 gap-y-2"
          >
            {footerLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="hover:text-black-900 dark:hover:text-white-900 transition-colors"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <p className="text-center">
            <a
              href="https://github.com/tarun7singh"
              target="_blank"
              className="hover:opacity-80 transition-opacity"
              rel="noopener noreferrer"
            >
              Designed & Crafted by Tarun Singh © 2026
            </a>
          </p>
        </div>
      </Container>
    </footer>
  );
};
