---
title: "Cutting Next.js Portfolio TBT by 54% (Cloudflare, PostHog & Server Components)"
description: "How a real SEO and performance audit cut Total Blocking Time from 1,500 ms to 690 ms, total payload from 547 KiB to 414 KiB, and Speed Index by 33% on tarunsingh.dev."
date: "2026-12-22"
tags: ["nextjs", "performance", "seo", "cloudflare", "posthog"]
draft: false
---

A Next.js portfolio with a few sections and one avatar shouldn't spend 1.5 seconds blocking the main thread on mobile. When I audited [`tarunsingh.dev`](https://tarunsingh.dev/), Lighthouse gave me **100/100 SEO**, **100/100 Accessibility**, and **100/100 Best Practices**—but only **73/100 Performance**, with **1,500 ms Total Blocking Time (TBT)** and **547 KiB** transferred.

Worse, Cloudflare Web Analytics real-user monitoring (RUM) showed mobile visitors were seeing a **4.0 s FCP** and **2.7 s LCP** at P75.

Here is every change that moved the needle—and the exact numbers before and after.

## Before vs. After (Warm Mobile Lighthouse)

| Metric | Before | After | Delta |
| :--- | :--- | :--- | :--- |
| **Performance** | 73 | **82** | **+9** |
| **Accessibility** | 100 | **100** | — |
| **Best Practices** | 100 | **100** | — |
| **SEO** | 100 | **100** | — |
| **Speed Index** | 3.3 s | **2.2 s** | **-33%** |
| **Total Blocking Time** | 1,500 ms | **690 ms** | **-54%** |
| **Time to Interactive** | 6.0 s | **4.3 s** | **-1.7 s** |
| **Total Transfer Size** | 547 KiB | **414 KiB** | **-24%** |
| **CLS** | 0 | **0** | — |

## 1. Stop Cloudflare Rocket Loader from Rewriting Next.js Scripts

Inspecting the live HTML showed every Next.js `<script>` tag had been rewritten by Cloudflare Rocket Loader to `type="<hash>-text/javascript"`. Rocket Loader intercepts script execution order, which conflicts with modern bundler hydration and adds avoidable main-thread work.

Turning **Rocket Loader → Off** under **Speed → Optimization** (followed by a cache purge) immediately removed those script rewrites.

## 2. Disable Unused PostHog Modules in *Both* Places

Lighthouse's bootup and unused-JS audits showed PostHog was loading two modules I didn't use on a static portfolio:

- `posthog-recorder.js` (~240 ms bootup, ~28 KiB unused JS)
- `surveys.js` (~28 KiB unused JS)

Turning off **Session Replay** in the PostHog dashboard immediately stopped `posthog-recorder.js` from loading. Interestingly, `surveys.js` **kept loading** even though Surveys was already disabled in the dashboard.

The fix was disabling both explicitly in `posthog.init()`:

```ts
posthog.init(process.env.NEXT_PUBLIC_POSTHOG_KEY || "", {
  api_host: "/ingest",
  ui_host: "https://us.posthog.com",
  person_profiles: "identified_only",
  disable_session_recording: true,
  disable_surveys: true,
});
```

After deploying that change, both scripts disappeared completely—dropping total weight from **482 KiB → 451 KiB**.

## 3. Remove `framer-motion` from the Homepage via Server Components

Because `app/page.tsx` was marked `"use client"`, every section—Hero, Skills, Open Source, Experience, Projects, and Contact—hydrated on the client and pulled `framer-motion` into the initial bundle.

Moving the homepage back to **Server Components** let me:

- Replace `framer-motion` hover/entrance animations with lightweight CSS transitions (`transition-transform duration-200 hover:-translate-y-1`).
- Server-render my open source pull requests via `next: { revalidate: 86400 }` instead of showing a client loading skeleton.
- Eliminate the **24 elements** that previously shipped in SSR HTML with `style="opacity:0"`.

That single refactor dropped total transfer size to **414 KiB**, cut **Speed Index from 3.3 s to 2.2 s**, and brought **TBT from 1,260 ms down to 690 ms**.

## 4. Bonus Fixes Found During the Same Audit

- **68-year `Cache-Control` bug:** `next.config.js` had `max-age=9999999999`, which overflowed/clamped to `2147483647` (~68 years) at the edge—locking an outdated `/og.png` in Cloudflare cache. Changed it to `public, max-age=86400, stale-while-revalidate=604800` and renamed the card to `/og-image.png` (`1200×630`, 82 KB).
- **Avatar compression:** `public/images/me.webp` (referenced directly by `Person.image` in JSON-LD) dropped from **735 KB → 32 KB (-96%)** after resizing to `640×640`.
- **Contrast bug hidden by `opacity:0`:** Once the Featured Project card stopped SSR-rendering at `opacity:0`, Lighthouse immediately flagged low contrast on `bg-blue-900` (`#3c6cff`). Darkening it to `#2347c9` with `#ffffff` / `#e5e7eb` text (7.46:1 / 6.02:1) restored Accessibility to **100/100**.

## Key Takeaway

A "100/100 SEO" Lighthouse badge can hide serious real-world problems—stale OG cards, 68-year cache headers, hidden SSR content, and heavy third-party analytics bundles. Measure both the HTML that crawlers actually receive and the JS that mobile browsers actually execute.
