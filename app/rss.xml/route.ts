import { getAllPosts, renderMarkdownWithToc } from "lib/blog";

const siteUrl = "https://tarunsingh.dev";

function escapeXml(value = ""): string {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function absolutizeHtmlUrls(html: string): string {
  return html.replace(
    /\b(src|href)="\/(?!\/)([^"]*)"/g,
    (_, attr: string, rest: string) => `${attr}="${siteUrl}/${rest}"`
  );
}

export function GET() {
  const posts = getAllPosts();
  const latestTimestamp = posts.reduce((max, post) => {
    const dt = new Date(post.updated || post.date || 0).getTime();
    return Number.isNaN(dt) ? max : Math.max(max, dt);
  }, 0);
  const lastBuildDate =
    latestTimestamp > 0
      ? new Date(latestTimestamp).toUTCString()
      : new Date().toUTCString();

  const items = posts
    .map((post) => {
      const url = `${siteUrl}/blog/${post.slug}/`;
      const pubDate = post.date ? new Date(post.date).toUTCString() : "";
      const { html } = renderMarkdownWithToc(post.content);
      const safeHtml = absolutizeHtmlUrls(html).replace(/]]>/g, "]]]]><![CDATA[>");
      const categories = post.tags
        .map((tag) => `      <category>${escapeXml(tag)}</category>`)
        .join("\n");
      return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <description>${escapeXml(post.description)}</description>
      ${pubDate ? `<pubDate>${pubDate}</pubDate>` : ""}
${categories}
      <content:encoded><![CDATA[${safeHtml}]]></content:encoded>
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>Tarun Singh: Blog</title>
    <link>${siteUrl}/blog/</link>
    <description>Short engineering write-ups on production AI systems, Next.js performance, browser extensions, and open source tools.</description>
    <language>en-us</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="${siteUrl}/rss.xml" rel="self" type="application/rss+xml"/>
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, stale-while-revalidate=86400",
    },
  });
}
