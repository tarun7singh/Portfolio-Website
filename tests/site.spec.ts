import { expect, test } from "@playwright/test";

const CORE_ROUTES = [
  "/",
  "/resume/",
  "/open-source/",
  "/projects/coach-bo/",
  "/projects/flag-guard/",
  "/flag-guard/privacy/",
];

test("hero tagline and site copy exclude 'production AI systems'", async ({
  page,
  request,
}) => {
  await page.goto("/");
  await expect(
    page.getByText("Building AI systems and full-stack products")
  ).toBeVisible();

  for (const route of ["/", "/resume/", "/blog/"]) {
    await page.goto(route);
    const bodyText = await page.locator("body").innerText();
    expect(bodyText.toLowerCase(), `body copy on ${route}`).not.toContain(
      "production ai systems"
    );
  }

  for (const asset of ["/llms.txt", "/rss.xml", "/site.webmanifest"]) {
    const res = await request.get(asset);
    expect(res.status(), `status for ${asset}`).toBe(200);
    const text = await res.text();
    expect(text.toLowerCase(), `content of ${asset}`).not.toContain(
      "production ai systems"
    );
  }
});

test("header navigation and footer links are valid and reachable", async ({
  page,
  request,
}) => {
  await page.goto("/");

  const headerNav = page.locator('nav[aria-label="Primary"]');
  const expectedHeaderLinks = [
    { label: "Experience", href: "/#experience" },
    { label: "Projects", href: "/#projects" },
    { label: "Blog", href: "/blog/" },
    { label: "Skills", href: "/#skills" },
    { label: "Open Source", href: "/open-source/" },
    { label: "Resume", href: "/resume/" },
    { label: "Contact", href: "/#contact" },
  ];
  for (const link of expectedHeaderLinks) {
    await expect(
      headerNav.getByRole("link", { name: link.label, exact: true })
    ).toHaveAttribute("href", link.href);
  }

  const footerNav = page.locator('nav[aria-label="Footer"]');
  const expectedFooterLinks = [
    { label: "Blog", href: "/blog/" },
    { label: "Resume", href: "/resume/" },
    { label: "Open Source", href: "/open-source/" },
    { label: "Coach Bo", href: "/projects/coach-bo/" },
    { label: "Flag Guard", href: "/projects/flag-guard/" },
    { label: "Privacy", href: "/flag-guard/privacy/" },
    { label: "RSS", href: "/rss.xml" },
  ];
  for (const link of expectedFooterLinks) {
    await expect(
      footerNav.getByRole("link", { name: link.label, exact: true })
    ).toHaveAttribute("href", link.href);
    const res = await request.get(link.href);
    expect(res.status(), `footer link ${link.href}`).toBe(200);
  }
});

test("theme toggle switches html class and persists across reload", async ({
  page,
}) => {
  await page.goto("/");
  const html = page.locator("html");
  const toggle = page.getByRole("button", { name: "Toggle theme" });

  await expect(toggle).toBeVisible();
  const initialIsDark = await html.evaluate((el) =>
    el.classList.contains("dark")
  );
  const expectedAfterToggle = initialIsDark ? "light" : "dark";

  await toggle.click();
  await expect(html).toHaveClass(new RegExp(`\\b${expectedAfterToggle}\\b`));

  await page.reload();
  await expect(html).toHaveClass(new RegExp(`\\b${expectedAfterToggle}\\b`));
});

test("no uncaught page errors or console errors on main routes", async ({
  page,
}) => {
  const pageErrors: string[] = [];
  const consoleErrors: string[] = [];

  page.on("pageerror", (err) => pageErrors.push(err.message));
  page.on("console", (msg) => {
    if (msg.type() !== "error") return;
    const text = msg.text();
    // Ignore third-party / analytics / mid-navigation abort noise across browsers
    if (
      /posthog|\/ingest|Failed to load resource|Navigated away from page/i.test(
        text
      )
    )
      return;
    consoleErrors.push(text);
  });

  for (const route of [
    ...CORE_ROUTES,
    "/blog/",
    "/blog/cutting-nextjs-tbt-by-54-percent/",
  ]) {
    await page.goto(route);
    await page.waitForLoadState("domcontentloaded");
  }

  expect(pageErrors, `page errors: ${pageErrors.join(" | ")}`).toEqual([]);
  expect(
    consoleErrors,
    `console errors: ${consoleErrors.join(" | ")}`
  ).toEqual([]);
});

test("all visible images load with valid dimensions and alt text", async ({
  page,
}) => {
  for (const route of [
    "/",
    "/resume/",
    "/projects/coach-bo/",
    "/projects/flag-guard/",
  ]) {
    await page.goto(route);
    const imgs = page.locator("img");
    const count = await imgs.count();
    for (let i = 0; i < count; i++) {
      const img = imgs.nth(i);
      if (!(await img.isVisible())) continue;
      const alt = await img.getAttribute("alt");
      const ariaHidden = await img.getAttribute("aria-hidden");
      if (ariaHidden !== "true") {
        expect(alt?.trim().length || 0, `alt text on ${route} img ${i}`).toBeGreaterThan(0);
      }
      await img.scrollIntoViewIfNeeded();
      await expect
        .poll(
          async () =>
            img.evaluate(
              (el: HTMLImageElement) => el.complete && el.naturalWidth
            ),
          { message: `image ${i} loaded on ${route}` }
        )
        .toBeGreaterThan(0);
    }
  }
});

test("security headers and public metadata assets are served correctly", async ({
  request,
}) => {
  const homeRes = await request.get("/");
  expect(homeRes.status()).toBe(200);
  const headers = homeRes.headers();
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(headers["x-frame-options"]).toBe("SAMEORIGIN");

  const robotsRes = await request.get("/robots.txt");
  expect(robotsRes.status()).toBe(200);
  expect((await robotsRes.text()).toLowerCase()).toContain("sitemap:");

  const manifestRes = await request.get("/site.webmanifest");
  expect(manifestRes.status()).toBe(200);
  const manifest = JSON.parse(await manifestRes.text());
  expect(manifest.name).toContain("Tarun Singh");
  expect(manifest.icons.length).toBeGreaterThan(0);

  const resumeRes = await request.get("/Resume.pdf");
  expect(resumeRes.status()).toBe(200);
  expect(resumeRes.headers()["content-type"]).toContain("application/pdf");
});

test("core pages have no horizontal overflow on mobile viewport", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of CORE_ROUTES) {
    await page.goto(route);
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth
    );
    expect(overflow, `horizontal overflow on ${route}`).toBe(false);
  }
});

test("blog reading progress updates on scroll and copy button copies code", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const writes: string[] = [];
    (window as unknown as { __copiedText?: string[] }).__copiedText = writes;
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (text: string) => {
          writes.push(text);
        },
      },
    });
  });

  await page.goto("/blog/flag-guard-zero-tracking-vpn-extension/");

  const progress = page.locator("#blog-progress");
  await expect(progress).toBeAttached();

  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2));
  await expect
    .poll(async () =>
      progress.evaluate((el) => {
        const match = el.style.transform.match(/scaleX\(([^)]+)\)/);
        return match ? Number(match[1]) : 0;
      })
    )
    .toBeGreaterThan(0.1);

  const firstCopyBtn = page.locator(".fd-code [data-copy]").first();
  await firstCopyBtn.scrollIntoViewIfNeeded();
  await firstCopyBtn.click();
  await expect(firstCopyBtn).toContainText("Copied");

  const copiedCount = await page.evaluate(
    () => (window as unknown as { __copiedText?: string[] }).__copiedText?.length || 0
  );
  expect(copiedCount).toBe(1);
});
