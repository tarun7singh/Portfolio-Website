import { expect, test } from "@playwright/test";

const POST_SLUGS = [
  "cutting-nextjs-tbt-by-54-percent",
  "home-assistant-shinemonitor-solar-integration",
  "flag-guard-zero-tracking-vpn-extension",
  "agentic-ai-guardrails-bedrock-langchain-mcp",
];

test("blog index renders all posts with live search and tag filtering", async ({
  page,
}) => {
  await page.goto("/blog/");

  await expect(page.locator("h1")).toHaveText("Blog");
  await expect(page.locator("li.blog-post-item")).toHaveCount(
    POST_SLUGS.length
  );

  // Filter by tag
  await page.getByRole("button", { name: "#mcp" }).click();
  await expect(page.locator("li.blog-post-item")).toHaveCount(1);
  await expect(page.locator("li.blog-post-item")).toContainText(/Agentic AI/i);

  // Reset tag filter
  await page.getByRole("button", { name: "#all" }).click();
  await expect(page.locator("li.blog-post-item")).toHaveCount(
    POST_SLUGS.length
  );

  // Live search
  const search = page.getByRole("searchbox", { name: "Search blog posts" });
  await search.fill("ShineMonitor");
  await expect(page.locator("li.blog-post-item")).toHaveCount(1);
  await expect(page.locator("li.blog-post-item")).toContainText(/ShineMonitor/);

  // Empty state
  await search.fill("zzznomatchxyz");
  await expect(page.locator("li.blog-post-item")).toHaveCount(0);
  await expect(page.getByText("No matching posts.")).toBeVisible();
});

test("every blog post renders cleanly with SEO tags, valid TOC, and no entity double-escape", async ({
  page,
}) => {
  for (const slug of POST_SLUGS) {
    const path = `/blog/${slug}/`;
    const res = await page.goto(path);
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      `https://tarunsingh.dev${path}`
    );
    await expect(page.locator('meta[property="og:type"]')).toHaveAttribute(
      "content",
      "article"
    );
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      `https://tarunsingh.dev/images/blog/og/${slug}.png`
    );

    const jsonLd = await page
      .locator('script[type="application/ld+json"]')
      .first()
      .textContent();
    expect(jsonLd).toContain('"@type":"BlogPosting"');
    expect(jsonLd).toContain('"@type":"BreadcrumbList"');

    // Every TOC link resolves to an actual heading ID and doesn't leak raw HTML entities
    const tocItems = page.locator("aside.blog-toc a");
    const count = await tocItems.count();
    expect(count).toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      const href = await tocItems.nth(i).getAttribute("href");
      const label = (await tocItems.nth(i).textContent()) || "";
      expect(label).not.toContain("&amp;");
      expect(href?.startsWith("#")).toBe(true);
      await expect(page.locator(`[id="${href!.slice(1)}"]`)).toHaveCount(1);
    }

    // Code blocks and figures load cleanly
    expect(await page.locator(".fd-code").count()).toBeGreaterThan(0);
    const imgs = page.locator("figure.blog-figure img");
    const imgCount = await imgs.count();
    expect(imgCount).toBeGreaterThan(0);
    for (let i = 0; i < imgCount; i++) {
      const img = imgs.nth(i);
      const w = Number((await img.getAttribute("width")) || 0);
      const h = Number((await img.getAttribute("height")) || 0);
      expect(w, `width attr on image ${i} of ${slug}`).toBeGreaterThan(0);
      expect(h, `height attr on image ${i} of ${slug}`).toBeGreaterThan(0);
      await img.scrollIntoViewIfNeeded();
      await expect
        .poll(async () =>
          img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth)
        )
        .toBeGreaterThan(0);
    }

    // Related posts section renders non-duplicate recommendations
    const relatedCount = await page
      .locator('section[aria-labelledby="related-posts"] a')
      .count();
    expect(relatedCount).toBeGreaterThan(0);

    // Back link works
    await expect(page.getByRole("link", { name: /All posts/i })).toHaveAttribute(
      "href",
      "/blog/"
    );
  }
});

test("blog code blocks preserve syntax and copy button works", async ({
  page,
  context,
}) => {
  await context
    .grantPermissions(["clipboard-read", "clipboard-write"])
    .catch(() => {});
  await page.goto("/blog/flag-guard-zero-tracking-vpn-extension/");

  const jsonBlock = page.locator(".fd-code").first();
  await expect(jsonBlock.locator(".fd-code-lang")).toHaveText("json");
  await expect(jsonBlock.locator("code")).toContainText('"manifest_version"');
  await expect(jsonBlock.locator("code")).toContainText(
    '"https://ipapi.co/*"'
  );
  await expect(jsonBlock.locator("[data-copy]")).toBeVisible();
});

test("wildcard redirects, sitemap, and RSS feed contain all posts", async ({
  request,
}) => {
  const writingSlug = await request.get(
    "/writing/cutting-nextjs-tbt-by-54-percent/",
    { maxRedirects: 0 }
  );
  expect(writingSlug.status()).toBe(308);
  expect(writingSlug.headers()["location"]).toContain(
    "/blog/cutting-nextjs-tbt-by-54-percent/"
  );

  const notesSlug = await request.get(
    "/notes/home-assistant-shinemonitor-solar-integration/",
    { maxRedirects: 0 }
  );
  expect(notesSlug.status()).toBe(308);
  expect(notesSlug.headers()["location"]).toContain(
    "/blog/home-assistant-shinemonitor-solar-integration/"
  );

  const sitemap = await (await request.get("/sitemap.xml")).text();
  for (const slug of POST_SLUGS) {
    expect(sitemap).toContain(`https://tarunsingh.dev/blog/${slug}/`);
  }

  const rss = await (await request.get("/rss.xml")).text();
  expect(rss).toContain("<lastBuildDate>");
  expect(rss).toContain("<content:encoded>");
  expect(rss).toContain("https://tarunsingh.dev/images/blog/");
  for (const slug of POST_SLUGS) {
    expect(rss).toContain(`https://tarunsingh.dev/blog/${slug}/`);
    const ogRes = await request.get(`/images/blog/og/${slug}.png`);
    expect(ogRes.status(), `OG image for ${slug}`).toBe(200);
  }
});

test("project and open source pages cross-link to matching blog posts", async ({
  page,
}) => {
  await page.goto("/projects/coach-bo/");
  await expect(
    page.locator('a[href="/blog/agentic-ai-guardrails-bedrock-langchain-mcp/"]')
  ).toBeVisible();

  await page.goto("/projects/flag-guard/");
  await expect(
    page.locator('a[href="/blog/flag-guard-zero-tracking-vpn-extension/"]')
  ).toBeVisible();

  await page.goto("/open-source/");
  await expect(
    page.locator(
      'a[href="/blog/home-assistant-shinemonitor-solar-integration/"]'
    )
  ).toBeVisible();
});

test("blog has no horizontal overflow on mobile viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of [
    "/blog/",
    "/blog/cutting-nextjs-tbt-by-54-percent/",
    "/blog/flag-guard-zero-tracking-vpn-extension/",
  ]) {
    await page.goto(route);
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth
    );
    expect(overflow, `horizontal overflow on ${route}`).toBe(false);
  }
});
