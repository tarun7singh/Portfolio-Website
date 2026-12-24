import { Container, Section } from "components";
import { formatPostDate, getAllPosts } from "lib/blog";
import Link from "next/link";
import { FC } from "react";

export const LatestWriting: FC = () => {
  const posts = getAllPosts().slice(0, 4);
  if (posts.length === 0) return null;

  return (
    <Section
      id="writing"
      className="mt-20 mb-16 md:mt-28"
      title={"Latest Writing"}
      description={
        "Engineering notes on AI systems, Next.js performance, browser extensions, and open source tools."
      }
    >
      <Container className="mt-8">
        <ul className="divide-y divide-white-700/30 dark:divide-white-300/60 border-t border-b border-white-700/30 dark:border-white-300/60">
          {posts.map((post) => (
            <li key={post.slug}>
              <Link
                href={`/blog/${post.slug}/`}
                className="group block py-5 transition-colors hover:bg-blue-900/[0.03] dark:hover:bg-blue-700/[0.06] -mx-3 px-3 rounded-lg"
              >
                <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-black-700 dark:text-white-500">
                  <time dateTime={post.date}>{formatPostDate(post.date)}</time>
                  <span>·</span>
                  <span>{post.readMin} min read</span>
                </div>
                <h3 className="mt-1.5 text-lg font-semibold text-black-900 dark:text-white-900 group-hover:text-blue-700 transition-colors">
                  {post.title}
                </h3>
                <p className="mt-1 text-sm md:text-base leading-6 text-black-700 dark:text-white-700 line-clamp-2">
                  {post.description}
                </p>
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap items-center gap-5">
          <Link
            href="/blog/"
            className="text-sm font-medium text-blue-700 underline underline-offset-4 hover:opacity-80 transition-opacity"
          >
            View all posts &rarr;
          </Link>
          <a
            href="/rss.xml"
            className="text-sm text-black-700 dark:text-white-500 hover:text-blue-700 transition-colors"
          >
            RSS feed
          </a>
        </div>
      </Container>
    </Section>
  );
};
