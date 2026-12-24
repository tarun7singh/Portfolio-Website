---
title: "Cutting Next.js Portfolio TBT from 1,500 ms to 690 ms"
seoTitle: "Cutting Next.js TBT from 1,500 ms to 690 ms"
description: "How I cut TBT 54% on tarunsingh.dev: turning off Rocket Loader, disabling unused PostHog scripts, and moving the homepage to Server Components."
date: "2026-12-22"
image: "/images/blog/og/cutting-nextjs-tbt-by-54-percent.png"
tags: ["nextjs", "performance", "seo", "cloudflare", "posthog"]
draft: false
---

My portfolio is a small static site with a few sections and one photo. When I ran Lighthouse mobile against [`tarunsingh.dev`](https://tarunsingh.dev/), SEO, Accessibility, and Best Practices were all at 100, while Performance sat at 73. Total Blocking Time (TBT) was 1,500 ms and the page transferred 547 KiB.

Cloudflare Web Analytics real-user data looked worse. At P75, visitors on mobile waited 4.0 seconds for FCP and 2.7 seconds for LCP.

I fixed it in three passes.

## Before and after (warm mobile Lighthouse)

| Metric | Before | After | Change |
| :--- | :--- | :--- | :--- |
| Performance | 73 | 82 | +9 |
| Accessibility | 100 | 100 | 0 |
| Best Practices | 100 | 100 | 0 |
| SEO | 100 | 100 | 0 |
| Speed Index | 3.3 s | 2.2 s | -33% |
| Total Blocking Time | 1,500 ms | 690 ms | -54% |
| Time to Interactive | 6.0 s | 4.3 s | -1.7 s |
| Total transfer size | 547 KiB | 414 KiB | -24% |
| CLS | 0 | 0 | 0 |

![Mobile Lighthouse metrics across each optimization pass from baseline live (73) to warm RSC (82)](/images/blog/lighthouse-before-after.webp)

## 1. Turn off Cloudflare Rocket Loader

In the live HTML, Cloudflare Rocket Loader had rewritten every Next.js script tag to `type="<hash>-text/javascript"`. That gets in the way of Next.js hydration and adds extra main-thread work.

I turned Rocket Loader off under Speed > Optimization in Cloudflare and ran a full cache purge.

## 2. Disable unused PostHog scripts in code

Lighthouse showed two PostHog bundles downloading on page load that I never use on this site:

- `posthog-recorder.js` (about 240 ms bootup time, 28 KiB unused)
- `surveys.js` (about 28 KiB unused)

Toggling Session Replay off in the PostHog dashboard stopped `posthog-recorder.js` right away. `surveys.js` kept loading even though Surveys was already turned off in project settings.

Adding both flags in `posthog.init()` stopped both requests:

```ts
posthog.init(process.env.NEXT_PUBLIC_POSTHOG_KEY || "", {
  api_host: "/ingest",
  ui_host: "https://us.posthog.com",
  person_profiles: "identified_only",
  disable_session_recording: true,
  disable_surveys: true,
});
```

Total payload dropped from 482 KiB to 451 KiB after that deploy.

## 3. Move the homepage back to Server Components

`app/page.tsx` had `"use client"` at the top, so every section hydrated on the client and pulled `framer-motion` into the main bundle.

Switching those sections to Server Components let me drop `framer-motion` from the homepage and use plain CSS transitions for hover states (`transition-transform duration-200 hover:-translate-y-1`). I also moved the open source pull request fetch to the server with `next: { revalidate: 86400 }`, which removed the client loading skeleton and put the links directly in the HTML:

```ts
// lib/oss.ts
const CONTRIBUTIONS_URL =
  "https://data.tarunsingh.dev/portfolio-assets/tarun-pull-requests.json";

export async function getOpenSourceContributions(): Promise<IContributions> {
  try {
    const response = await fetch(CONTRIBUTIONS_URL, {
      next: { revalidate: 86400 },
    });
    if (!response.ok) return {};
    const data = (await response.json()) as IContributions;
    return data && typeof data === "object" ? data : {};
  } catch {
    return {};
  }
}
```

Before that change, 24 elements on `/` shipped in SSR HTML with `style="opacity:0"` waiting for scroll observers. After removing those animations, the count went to 0. Transfer size fell to 414 KiB, Speed Index dropped to 2.2 s, and TBT fell from 1,260 ms to 690 ms.

## Other bugs I found along the way

- `next.config.js` set `Cache-Control: public, max-age=9999999999, must-revalidate` on static assets. Cloudflare clamped that to `2147483647` seconds (about 68 years), which pinned an old `og.png` at the edge. I lowered it and added `webp` and `pdf` to the matcher, then switched the OpenGraph card to `/og-image.png` (1200x630, 82 KB):

```js
// next.config.js
async headers() {
  return [
    {
      source: "/:all*(svg|png|webp|css|mp3|pdf)",
      headers: [
        {
          key: "Cache-Control",
          value: "public, max-age=86400, stale-while-revalidate=604800",
        },
      ],
    },
  ];
}
```

- `public/images/me.webp`, referenced directly by `Person.image` in JSON-LD, was 735 KB at 1199x1199. Resizing it to 640x640 at quality 84 brought it down to 32 KB.
- Removing `opacity:0` from the featured project card exposed a contrast bug on `bg-blue-900` (`#3c6cff`). Changing the background to `#2347c9` with `#ffffff` and `#e5e7eb` text raised contrast to 7.46:1 and 6.02:1 and put Accessibility back at 100.

![Homepage Projects section after moving to Server Components and fixing the Coach Bo card background to #2347c9](/images/blog/portfolio-homepage-after.webp)

Lighthouse still gives 100/100 SEO to pages with stale social cards, broken cache lifetimes, and hidden SSR content. Checking the raw HTML response and Cloudflare's RUM numbers caught all of those.
