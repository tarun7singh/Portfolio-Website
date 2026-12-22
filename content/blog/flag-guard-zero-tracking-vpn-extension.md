---
title: "Building a Zero-Tracking VPN Country Flag Extension (Manifest V3)"
description: "Inside Flag Guard: rendering crisp toolbar country flags with OffscreenCanvas, failing over on HTTP 429, and keeping permissions minimal on Chrome and Firefox."
date: "2026-12-22"
tags: ["browser-extension", "manifest-v3", "privacy", "javascript"]
draft: false
---

When you use a VPN for remote work, travel, or privacy, it's surprisingly easy to forget whether it's still connected—or which country it's actually routing through. I built [**Flag Guard — VPN & IP Location Verifier**](/projects/flag-guard/) to answer that question with a single glance at the browser toolbar.

Here are the practical Manifest V3 decisions behind it.

## 1. Keep Permissions Strictly Minimal

A VPN checker shouldn't ask for broad access to your browsing history. In `src/manifest.json`, Flag Guard declares only what it needs:

```json
{
  "manifest_version": 3,
  "permissions": ["activeTab", "alarms"],
  "host_permissions": [
    "https://ipapi.co/*",
    "https://ipinfo.io/*"
  ]
}
```

- `alarms` schedules the periodic 60-second IP location check inside the service worker lifecycle (no fragile `setInterval` timers).
- `host_permissions` limits outbound requests strictly to the two geolocation lookup services.
- No analytics, no user accounts, and no backend server logging your IP.

## 2. Dynamic Toolbar Icons with `OffscreenCanvas`

Manifest V3 background contexts don't have access to the DOM, so you can't create a `<canvas>` element to draw a flag badge dynamically. Instead, `OffscreenCanvas` works cleanly in both service workers and background scripts:

```js
function createGlobeIcon() {
  const canvas = new OffscreenCanvas(19, 19);
  const ctx = canvas.getContext("2d");

  ctx.clearRect(0, 0, 19, 19);
  ctx.font = "16px Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("🌍", 9.5, 9.5);

  chrome.action.setIcon({
    imageData: {
      19: ctx.getImageData(0, 0, 19, 19),
    },
  });
}
```

On startup—before the first lookup completes—the toolbar shows a globe icon, then swaps to the detected country flag as soon as a lookup succeeds.

## 3. Graceful HTTP 429 Failover

Free IP geolocation APIs rate-limit aggressively, especially if many users share a VPN exit IP. Rather than breaking when one endpoint returns `429 Too Many Requests`, Flag Guard normalizes responses behind a tiny provider array and rotates to the fallback on `429`:

```js
const apis = [
  {
    url: "https://ipapi.co/json/",
    parseData: (data) => ({
      ip: data.ip,
      city: data.city,
      region: data.region,
      countryCode: data.country_code,
      country: data.country_name,
    }),
  },
  {
    url: "https://ipinfo.io/json",
    parseData: (data) => ({
      ip: data.ip,
      city: data.city,
      region: data.region,
      countryCode: data.country,
      country: data.country,
    }),
  },
];
```

If `ipapi.co` rate-limits, `currentApiIndex` advances modulo `apis.length` and immediately retries against `ipinfo.io`.

## 4. Chrome & Firefox from One Codebase

Keeping the extension free of heavy frameworks makes cross-browser packaging simple. Adding `browser_specific_settings.gecko.id` in `manifest.json` lets the same `src/` folder ship to both the Chrome Web Store and Mozilla Add-ons.

## Links

- Project overview: [Flag Guard](/projects/flag-guard/)
- Privacy policy: [Flag Guard Privacy Policy](/flag-guard/privacy/)
- Source code: [`tarun7singh/Country-Flag`](https://github.com/tarun7singh/Country-Flag)
