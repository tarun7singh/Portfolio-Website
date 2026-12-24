import { expect, test } from "@playwright/test";

test("has title", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle(
    /Tarun Singh | Senior Software Engineer at Criteria Corp/
  );
});

test("validate all links", async ({ page }) => {
  const validLinks = {
    linkedIn: "https://www.linkedin.com/in/tarun7singh/",
    github: "https://github.com/tarun7singh",
    twitter: "https://twitter.com/tarun7singh",
    resume: "/Resume.pdf",
    email: "mailto:hello@tarunsingh.dev",
  };
  await page.goto("/");
  expect(
    await page
      .getByRole("link", { name: "LinkedIn Profile" })
      .getAttribute("href")
  ).toEqual(validLinks.linkedIn);
  expect(
    await page
      .getByRole("link", { name: "Github profile" })
      .getAttribute("href")
  ).toEqual(validLinks.github);
  expect(
    await page
      .getByRole("link", { name: "Twitter profile" })
      .getAttribute("href")
  ).toEqual(validLinks.twitter);
  expect(
    await page.getByRole("link", { name: "Resume-PDF" }).getAttribute("href")
  ).toEqual(validLinks.resume);
  expect(
    await page
      .getByRole("link", { name: "hello@tarunsingh.dev" })
      .getAttribute("href")
  ).toEqual(validLinks.email);
});

test("has one canonical homepage heading, rich SEO tags, and ProfilePage JSON-LD", async ({
  page,
}) => {
  await page.goto("/");

  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
  await expect(page.locator('meta[name="description"]')).toHaveCount(1);
  await expect(page.locator('meta[name="robots"]')).toHaveCount(1);
  await expect(page.locator('meta[name="googlebot"]')).toHaveAttribute(
    "content",
    /max-image-preview:large/
  );
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    "content",
    "https://tarunsingh.dev/og-image.png"
  );
  await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute(
    "content",
    "1200"
  );
  await expect(page.locator('meta[property="og:image:height"]')).toHaveAttribute(
    "content",
    "630"
  );
  await expect(page.locator('link[rel="me"]')).toHaveCount(3);

  const jsonLd = await page
    .locator('script[type="application/ld+json"]')
    .first()
    .textContent();
  expect(jsonLd).toContain('"@type":"ProfilePage"');
  expect(jsonLd).toContain('"@type":"Person"');

  // Option B section ordering + direct blog links on homepage
  const sectionIds = await page
    .locator("main section[id]")
    .evaluateAll((els) => els.map((el) => el.id));
  expect(sectionIds).toEqual([
    "experience",
    "projects",
    "writing",
    "skills",
    "open-source",
    "contact",
  ]);
  await expect(
    page.locator('#writing a[href^="/blog/"]')
  ).toHaveCount(5); // 4 posts + "View all posts"
});

test("privacy page has page-specific SEO metadata and isolated JSON-LD", async ({
  page,
}) => {
  await page.goto("/flag-guard/privacy/");

  await expect(page).toHaveTitle("Privacy Policy | Tarun Singh");
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://tarunsingh.dev/flag-guard/privacy/"
  );
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    "content",
    "Privacy Policy | Tarun Singh"
  );
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
    "content",
    "https://tarunsingh.dev/og-image.png"
  );
  await expect(page.locator('meta[name="twitter:site"]')).toHaveAttribute(
    "content",
    "@tarun7singh"
  );
  await expect(
    page.locator('nav[aria-label="Breadcrumb"] a[href="/projects/flag-guard/"]')
  ).toHaveCount(1);

  const jsonLd = await page
    .locator('script[type="application/ld+json"]')
    .first()
    .textContent();
  expect(jsonLd).toContain('"@type":"BreadcrumbList"');
  expect(jsonLd).not.toContain('"@type":"ProfilePage"');
});

test("new SEO pages render with canonical URLs and structured data", async ({
  page,
}) => {
  const routes = [
    { path: "/resume/", title: /Resume/, schema: '"@type":"BreadcrumbList"' },
    {
      path: "/open-source/",
      title: /Open Source Contributions/,
      schema: '"@type":"CollectionPage"',
    },
    {
      path: "/projects/flag-guard/",
      title: /Flag Guard/,
      schema: '"@type":"SoftwareApplication"',
    },
    {
      path: "/projects/coach-bo/",
      title: /Coach Bo/,
      schema: '"@type":"BreadcrumbList"',
    },
  ];

  for (const route of routes) {
    const res = await page.goto(route.path);
    expect(res?.status()).toBe(200);
    await expect(page).toHaveTitle(route.title);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      `https://tarunsingh.dev${route.path}`
    );
    const jsonLd = await page
      .locator('script[type="application/ld+json"]')
      .first()
      .textContent();
    expect(jsonLd).toContain(route.schema);
  }
});

test("blog index, post pages, redirects, sitemap, and RSS feed work", async ({
  page,
  request,
}) => {
  const indexRes = await page.goto("/blog/");
  expect(indexRes?.status()).toBe(200);
  await expect(page).toHaveTitle(/Blog/);
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    "https://tarunsingh.dev/blog/"
  );

  const postPath = "/blog/cutting-nextjs-tbt-by-54-percent/";
  const postRes = await page.goto(postPath);
  expect(postRes?.status()).toBe(200);
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    `https://tarunsingh.dev${postPath}`
  );
  const postJsonLd = await page
    .locator('script[type="application/ld+json"]')
    .first()
    .textContent();
  expect(postJsonLd).toContain('"@type":"BlogPosting"');

  const writingRedir = await request.get("/writing/", { maxRedirects: 0 });
  expect(writingRedir.status()).toBe(308);
  expect(writingRedir.headers()["location"]).toContain("/blog/");

  const notesRedir = await request.get("/notes/", { maxRedirects: 0 });
  expect(notesRedir.status()).toBe(308);
  expect(notesRedir.headers()["location"]).toContain("/blog/");

  const sitemapRes = await request.get("/sitemap.xml");
  expect(sitemapRes.status()).toBe(200);
  const sitemapText = await sitemapRes.text();
  expect(sitemapText).toContain("https://tarunsingh.dev/blog/");
  expect(sitemapText).toContain(`https://tarunsingh.dev${postPath}`);

  const rssRes = await request.get("/rss.xml");
  expect(rssRes.status()).toBe(200);
  expect(await rssRes.text()).toContain("<rss");
});

test("not-found page returns 404 with a link home", async ({ page }) => {
  const response = await page.goto("/does-not-exist-seo-check/");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("link", { name: "Back to home" })).toHaveAttribute(
    "href",
    "/"
  );
});
