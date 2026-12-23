"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

export type PostSummary = {
  slug: string;
  title: string;
  description: string;
  date: string;
  formattedDate: string;
  readMin: number;
  tags: string[];
  tagClasses: Record<string, string>;
};

export function BlogIndexClient({
  posts,
  allTags,
}: {
  posts: PostSummary[];
  allTags: string[];
}) {
  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      const matchesTag = activeTag === "all" || post.tags.includes(activeTag);
      if (!matchesTag) return false;
      if (!q) return true;
      return `${post.title} ${post.description} ${post.tags.join(" ")}`
        .toLowerCase()
        .includes(q);
    });
  }, [posts, query, activeTag]);

  return (
    <>
      <div className="mb-6">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter posts by title, topic, or tag..."
          aria-label="Search blog posts"
          className="blog-search"
        />
        <div
          className="mt-3.5 flex flex-wrap gap-x-3.5 gap-y-1.5 font-mono text-xs"
          role="group"
          aria-label="Filter by tag"
        >
          <button
            type="button"
            onClick={() => setActiveTag("all")}
            className={`blog-tag-filter ${activeTag === "all" ? "active" : ""}`}
          >
            #all
          </button>
          {allTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setActiveTag(tag)}
              className={`blog-tag-filter ${activeTag === tag ? "active" : ""}`}
            >
              #{tag}
            </button>
          ))}
        </div>
      </div>

      {filtered.length > 0 ? (
        <ul className="list-none m-0 p-0">
          {filtered.map((post) => (
            <li key={post.slug} className="blog-post-item">
              <div className="blog-post-meta">
                <time dateTime={post.date}>{post.formattedDate}</time>
                <span>·</span>
                <span>{post.readMin} min read</span>
              </div>
              <Link
                href={`/blog/${post.slug}/`}
                className="blog-post-title"
              >
                {post.title}
              </Link>
              <p className="blog-post-desc">{post.description}</p>
              <div className="flex flex-wrap gap-2">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className={`blog-tag-pill ${post.tagClasses[tag] || "blog-tag-blue"}`}
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="py-10 text-sm text-black-700 dark:text-white-500">
          No matching posts.
        </p>
      )}
    </>
  );
}
