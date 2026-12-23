import fs from "node:fs";
import path from "node:path";

import matter from "gray-matter";
import { marked, type Tokens } from "marked";

const BLOG_DIR = path.join(process.cwd(), "content", "blog");

export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  date: string;
  updated?: string;
  tags: string[];
  draft: boolean;
  image?: string;
  readMin: number;
  words: number;
  content: string;
};

export type TocItem = {
  depth: 2 | 3;
  id: string;
  text: string;
};

export function escapeHtml(s = ""): string {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function decodeEntities(s = ""): string {
  return s
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function slugify(text = ""): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function formatPostDate(value: string): string {
  if (!value) return "";
  const dt = new Date(value);
  if (Number.isNaN(dt.getTime())) return value;
  return dt.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function getTagToneClass(tag: string): string {
  if (["ai", "agentic-ai", "aws-bedrock", "langchain", "mcp"].includes(tag)) {
    return "blog-tag-violet";
  }
  if (["home-assistant", "solar", "python"].includes(tag)) {
    return "blog-tag-green";
  }
  if (["browser-extension", "manifest-v3", "privacy"].includes(tag)) {
    return "blog-tag-amber";
  }
  if (
    [
      "javascript",
      "open-source",
      "cloudflare",
      "posthog",
      "reverse-engineering",
    ].includes(tag)
  ) {
    return "blog-tag-cyan";
  }
  return "blog-tag-blue";
}

function highlightCode(raw: string, lang: string): string {
  const esc = escapeHtml(raw);
  if (["text", "txt", "md", "markdown"].includes(lang)) return esc;
  if (lang === "json") {
    const pattern =
      /(&quot;(?:\\.|[^&]|&(?!quot;))*&quot;)|(\b-?\d+(?:\.\d+)?\b)|(\b(?:true|false|null)\b)/g;
    return esc.replace(pattern, (...args) => {
      const m = String(args[0]);
      if (args[1]) return `<span class="tok-str">${m}</span>`;
      if (args[2]) return `<span class="tok-num">${m}</span>`;
      if (args[3]) return `<span class="tok-kw">${m}</span>`;
      return m;
    });
  }
  if (lang === "python" || lang === "py") {
    const pattern =
      /(#.*$)|(&quot;(?:\\.|[^&]|&(?!quot;))*&quot;|'(?:\\.|[^'])*')|\b(def|class|async|await|return|if|elif|else|for|in|not|and|or|import|from|as|try|except|raise|continue|break|pass|with|assert|True|False|None)\b|\b(\d+(?:\.\d+)?)\b/gm;
    return esc.replace(pattern, (...args) => {
      const m = String(args[0]);
      if (args[1]) return `<span class="tok-com">${m}</span>`;
      if (args[2]) return `<span class="tok-str">${m}</span>`;
      if (args[3]) return `<span class="tok-kw">${m}</span>`;
      if (args[4]) return `<span class="tok-num">${m}</span>`;
      return m;
    });
  }
  if (lang === "yaml" || lang === "yml" || lang === "bash" || lang === "sh") {
    const pattern =
      /(#.*$)|(&quot;(?:\\.|[^&]|&(?!quot;))*&quot;|'(?:\\.|[^'])*')|^(\s*-?\s*[a-zA-Z0-9_.-]+:)|\b(\d+(?:\.\d+)?)\b/gm;
    return esc.replace(pattern, (...args) => {
      const m = String(args[0]);
      if (args[1]) return `<span class="tok-com">${m}</span>`;
      if (args[2]) return `<span class="tok-str">${m}</span>`;
      if (args[3]) return `<span class="tok-kw">${m}</span>`;
      if (args[4]) return `<span class="tok-num">${m}</span>`;
      return m;
    });
  }
  const pattern =
    /(\/\/.*$)|(&quot;(?:\\.|[^&]|&(?!quot;))*&quot;|'(?:\\.|[^'])*'|`(?:\\.|[^`])*`)|\b(const|let|var|function|async|await|return|if|else|for|of|in|new|import|from|export|default|try|catch|throw|continue|break|true|false|null|undefined|type|interface|typeof)\b|\b(\d+(?:\.\d+)?)\b/gm;

  return esc.replace(pattern, (...args) => {
    const m = String(args[0]);
    if (args[1]) return `<span class="tok-com">${m}</span>`;
    if (args[2]) return `<span class="tok-str">${m}</span>`;
    if (args[3]) return `<span class="tok-kw">${m}</span>`;
    if (args[4]) return `<span class="tok-num">${m}</span>`;
    return m;
  });
}

export function getAllPosts(): BlogPost[] {
  if (!fs.existsSync(BLOG_DIR)) return [];
  const files = fs
    .readdirSync(BLOG_DIR)
    .filter((file) => file.endsWith(".md"))
    .sort();

  const posts = files.map((file): BlogPost => {
    const slug = file.replace(/\.md$/, "");
    const raw = fs.readFileSync(path.join(BLOG_DIR, file), "utf8");
    const { data, content } = matter(raw);
    const words = content.trim().split(/\s+/).filter(Boolean).length;
    const readMin = Math.max(1, Math.round(words / 200));

    return {
      slug,
      title: String(data.title || slug),
      description: String(data.description || ""),
      date: String(data.date || ""),
      updated: data.updated ? String(data.updated) : undefined,
      tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
      draft: Boolean(data.draft),
      image: data.image ? String(data.image) : undefined,
      readMin,
      words,
      content,
    };
  });

  return posts
    .filter((post) => !post.draft)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getPostBySlug(slug: string): BlogPost | undefined {
  return getAllPosts().find((post) => post.slug === slug);
}

export function getRelatedPosts(
  current: BlogPost,
  allPosts: BlogPost[],
  limit = 2
): BlogPost[] {
  const tags = new Set(current.tags);
  return allPosts
    .filter((p) => p.slug !== current.slug)
    .map((post) => {
      const overlap = post.tags.reduce(
        (sum, t) => sum + (tags.has(t) ? 1 : 0),
        0
      );
      return { post, overlap };
    })
    .sort((a, b) => {
      if (b.overlap !== a.overlap) return b.overlap - a.overlap;
      return b.post.date.localeCompare(a.post.date);
    })
    .slice(0, limit)
    .map((item) => item.post);
}

export function renderMarkdownWithToc(mdContent: string): {
  html: string;
  toc: TocItem[];
} {
  const toc: TocItem[] = [];
  const used = new Map<string, number>();
  const renderer = new marked.Renderer();

  renderer.heading = function (token: Tokens.Heading) {
    const text = this.parser.parseInline(token.tokens);
    const plain = decodeEntities(text.replace(/<[^>]+>/g, ""));
    let id = slugify(plain) || "section";
    const count = used.get(id);
    if (count !== undefined) {
      used.set(id, count + 1);
      id = `${id}-${count + 1}`;
    } else {
      used.set(id, 0);
    }
    if (token.depth === 2 || token.depth === 3) {
      toc.push({ depth: token.depth, id, text: plain });
    }
    return `<h${token.depth} id="${id}"><a class="blog-anchor" href="#${id}" aria-label="Link to ${escapeHtml(plain)}">#</a>${text}</h${token.depth}>\n`;
  };

  renderer.code = function (token: Tokens.Code) {
    const lang = (token.lang || "text").split(/\s+/)[0].toLowerCase();
    const highlighted = highlightCode(token.text, lang);
    return `<div class="fd-code">
      <div class="fd-code-head">
        <span class="fd-code-lang">${escapeHtml(lang)}</span>
        <button type="button" class="fd-copy" data-copy aria-label="Copy code">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
          <span>Copy</span>
        </button>
      </div>
      <pre><code class="language-${escapeHtml(lang)}">${highlighted}</code></pre>
    </div>\n`;
  };

  renderer.paragraph = function (token: Tokens.Paragraph) {
    if (token.tokens.length === 1 && token.tokens[0].type === "image") {
      const img = token.tokens[0] as Tokens.Image;
      const alt = escapeHtml(img.text || "");
      const src = escapeHtml(img.href || "");
      const caption = alt ? `<figcaption>${alt}</figcaption>` : "";
      return `<figure class="blog-figure"><img src="${src}" alt="${alt}" loading="lazy" decoding="async" />${caption}</figure>\n`;
    }
    return `<p>${this.parser.parseInline(token.tokens)}</p>\n`;
  };

  renderer.image = function (token: Tokens.Image) {
    const alt = escapeHtml(token.text || "");
    const src = escapeHtml(token.href || "");
    return `<img src="${src}" alt="${alt}" loading="lazy" decoding="async" />`;
  };

  renderer.table = function (token: Tokens.Table) {
    let head = "<tr>";
    for (const cell of token.header) {
      head += `<th>${this.parser.parseInline(cell.tokens)}</th>`;
    }
    head += "</tr>";
    let body = "";
    for (const row of token.rows) {
      body += "<tr>";
      for (const cell of row) {
        body += `<td>${this.parser.parseInline(cell.tokens)}</td>`;
      }
      body += "</tr>";
    }
    return `<div class="blog-table-wrap"><table><thead>${head}</thead><tbody>${body}</tbody></table></div>\n`;
  };

  const html = marked.parse(mdContent, { gfm: true, renderer, async: false });
  return { html, toc };
}
