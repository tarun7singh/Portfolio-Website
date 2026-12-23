"use client";

import { useEffect } from "react";

export function ReadingTools() {
  useEffect(() => {
    const progress = document.getElementById("blog-progress");
    const onScroll = () => {
      if (!progress) return;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      progress.style.transform = `scaleX(${pct})`;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const copyButtons = Array.from(
      document.querySelectorAll<HTMLButtonElement>("[data-copy]")
    );
    const onCopy = async (event: Event) => {
      const btn = event.currentTarget as HTMLButtonElement;
      const code =
        btn.closest(".fd-code")?.querySelector("code")?.innerText || "";
      const label = btn.querySelector("span");
      try {
        await navigator.clipboard.writeText(code);
        if (label) label.textContent = "Copied";
        window.setTimeout(() => {
          if (label) label.textContent = "Copy";
        }, 1400);
      } catch {
        if (label) label.textContent = "Error";
      }
    };
    copyButtons.forEach((btn) => btn.addEventListener("click", onCopy));

    const tocLinks = Array.from(
      document.querySelectorAll<HTMLAnchorElement>(".blog-toc a")
    );
    const headings = tocLinks
      .map((a) => {
        const href = a.getAttribute("href");
        return href ? document.getElementById(href.slice(1)) : null;
      })
      .filter((el): el is HTMLElement => Boolean(el));

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            tocLinks.forEach((a) =>
              a.classList.toggle(
                "active",
                a.getAttribute("href") === `#${entry.target.id}`
              )
            );
          }
        }
      },
      { rootMargin: "-90px 0px -70% 0px" }
    );
    headings.forEach((h) => observer.observe(h));

    return () => {
      window.removeEventListener("scroll", onScroll);
      copyButtons.forEach((btn) => btn.removeEventListener("click", onCopy));
      observer.disconnect();
    };
  }, []);

  return <div id="blog-progress" aria-hidden="true" />;
}
