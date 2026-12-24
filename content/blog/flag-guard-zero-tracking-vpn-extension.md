---
title: "Building a Zero-Tracking VPN Country Flag Extension (Manifest V3)"
seoTitle: "Zero-Tracking VPN Flag Extension (Manifest V3)"
description: "How Flag Guard renders toolbar country flags with OffscreenCanvas, rotates APIs on HTTP 429, and uses only activeTab and alarms permissions."
date: "2025-08-03"
updated: "2026-12-22"
image: "/images/blog/og/flag-guard-zero-tracking-vpn-extension.png"
tags: ["browser-extension", "manifest-v3", "privacy", "javascript"]
draft: false
---

When I leave a VPN on, I sometimes forget whether it is still connected or which country it is exiting through. I built [Flag Guard](/projects/flag-guard/) so the browser toolbar shows the country flag for my current public IP without opening a popup or a "what is my IP" site.

It is a small Manifest V3 extension (version 1.0.4) with no framework and no backend.

![Flag Guard popup states rendered from src/popup.html with sample responses](/images/blog/flag-guard-popup-states.webp)

## Minimal permissions

A toolbar IP check does not need access to browsing history or page contents. `src/manifest.json` requests only `activeTab`, `alarms`, and host permissions for the two lookup APIs:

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

`alarms` schedules the background check every 60 seconds inside the service worker lifecycle. There are no accounts, no analytics, and no remote storage.

## Drawing the toolbar icon with OffscreenCanvas

Manifest V3 background workers do not have a DOM, so you cannot create a regular `<canvas>` element. `OffscreenCanvas` works there instead. Before the first lookup finishes, the extension draws a globe icon and replaces it with the country flag once a response comes back:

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

## Rotating providers on HTTP 429

Free IP geolocation endpoints rate-limit shared VPN exit IPs often. To keep working when one hits `429`, Flag Guard normalizes responses behind a two-provider array and advances `currentApiIndex` to the next entry:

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

One minor quirk: `ipinfo.io/json` returns only the country code, not the full country name, so the parser maps both fields to `data.country`.

The retry loop in `src/background.js` advances `currentApiIndex` on `429` or thrown errors and falls back to the globe icon if every provider fails:

```js
const maxRetries = apis.length;

for (let attempt = 0; attempt < maxRetries; attempt++) {
  try {
    const api = apis[currentApiIndex];
    const response = await fetch(api.url, {
      method: "GET",
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; Country-Flag-Extension/1.0)",
        Accept: "application/json",
      },
    });

    if (response.status === 429) {
      currentApiIndex = (currentApiIndex + 1) % apis.length;
      continue;
    }

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    const parsed = api.parseData(data);
    if (parsed.countryCode && parsed.country) {
      currentLocationData = { ...parsed, lastUpdated: Date.now() };
      updateIconWithFlag(parsed.countryCode);
      return;
    }
    throw new Error("Incomplete data from API");
  } catch (error) {
    currentApiIndex = (currentApiIndex + 1) % apis.length;
    if (attempt === maxRetries - 1) {
      currentLocationData = { error: error.message, lastUpdated: Date.now() };
      createGlobeIcon();
    }
  }
}
```

## Shipping to Chrome and Firefox from one folder

Adding `browser_specific_settings.gecko.id` in `manifest.json` lets the same `src/` directory run on both Chrome and Firefox without a build step:

```json
{
  "manifest_version": 3,
  "background": {
    "scripts": ["background.js"]
  },
  "browser_specific_settings": {
    "gecko": {
      "id": "country-flag@example.com"
    }
  }
}
```

In `background.js`, Firefox background pages still have `window`, while Chrome service workers do not, so periodic checks branch on `typeof window`:

```js
if (typeof window !== "undefined") {
  window.addEventListener("online", () => {
    if (isOffline) {
      isOffline = false;
      fetchLocationData();
    }
  });
  window.addEventListener("offline", () => {
    isOffline = true;
  });
  setInterval(fetchLocationData, 60 * 1000);
} else {
  chrome.alarms.create("refresh", { periodInMinutes: 1 });
  chrome.alarms.create("network-status", { periodInMinutes: 1 / 60 });
  chrome.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === "refresh") {
      fetchLocationData();
    } else if (alarm.name === "network-status") {
      const newIsOffline = !navigator.onLine;
      if (isOffline && !newIsOffline) fetchLocationData();
      isOffline = newIsOffline;
    }
  });
}
```

![Flag Guard project overview page on tarunsingh.dev](/images/blog/flag-guard-project-page.webp)

More details:

- Project page: [Flag Guard](/projects/flag-guard/)
- Privacy policy: [Flag Guard Privacy Policy](/flag-guard/privacy/)
- Source: [tarun7singh/Country-Flag](https://github.com/tarun7singh/Country-Flag)
