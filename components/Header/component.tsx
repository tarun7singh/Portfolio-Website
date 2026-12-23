"use client";

import clsx from "clsx";
import Link from "next/link";
import { useTheme } from "next-themes";
import { FC, useCallback, useEffect, useRef, useState } from "react";
import { FaMoon, FaSun } from "react-icons/fa";
import useSound from "use-sound";

import { useHeaderVisible } from "./libs/useHeaderVisible";

enum Themes {
  light = "light",
  dark = "dark",
}

const navLinks = [
  { href: "/#skills", label: "Skills" },
  { href: "/#experience", label: "Experience" },
  { href: "/#projects", label: "Projects" },
  { href: "/blog/", label: "Blog" },
  { href: "/open-source/", label: "Open Source" },
  { href: "/resume/", label: "Resume" },
  { href: "/#contact", label: "Contact" },
];

export const Header: FC = () => {
  const [playOnDark] = useSound("/sounds/dark-on.mp3");
  const [playOnLight] = useSound("/sounds/light-on.mp3");
  const visible = useHeaderVisible();
  const ref = useRef<HTMLDivElement>(null);

  const [mounted, setMounted] = useState(false);

  const { theme, setTheme } = useTheme();

  const toggleTheme = useCallback(() => {
    if (theme === Themes.light) {
      playOnLight();
    } else {
      playOnDark();
    }

    setTheme(theme === Themes.light ? Themes.dark : Themes.light);
  }, [setTheme, theme, playOnDark, playOnLight]);

  useEffect(() => setMounted(true), []);

  return (
    <header
      className={clsx(
        "fixed z-10 w-full opacity-90 bg-lightTheme dark:bg-darkTheme transition-top duration-300",
        visible ? "top-0" : "-top-28"
      )}
    >
      <div className="px-6 sm:px-8 mx-auto max-w-5xl flex items-center justify-between gap-4 py-2 md:py-4 text-black-900 dark:text-white-900">
        <Link href="/" className="shrink-0">
          <span
            style={{ fontFamily: "var(--font-tangerine), tangerine, cursive" }}
            className="font-tangerine whitespace-nowrap text-4xl font-bold md:text-5xl text-black-900 dark:text-white-900"
          >
            Tarun Singh
          </span>
        </Link>
        <div className="flex items-center gap-4 lg:gap-6">
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-4 lg:gap-5 text-sm font-medium text-black-700 dark:text-white-700"
          >
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="hover:text-black-900 dark:hover:text-white-900 transition-colors whitespace-nowrap"
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center">
            <button
              className="items-center justify-center w-12 h-12 rounded-md dark:bg-gray-900 bg-pink focus:outline-none focus:ring-2 ring-blue-700 d-flex"
              onClick={toggleTheme}
              aria-label="Toggle theme"
            >
              {mounted ? (
                theme === Themes.light ? (
                  <FaMoon className="inline w-6 h-6 ml-1" />
                ) : (
                  <FaSun className="inline w-6 h-6" />
                )
              ) : null}
            </button>
            <div className="relative ml-2 md:ml-4" ref={ref}>
              <span className="absolute top-0 right-0 flex items-center justify-center w-10 h-full text-center pointer-events-none"></span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
