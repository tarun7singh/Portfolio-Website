import { Container } from "components/Container";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Not Found",
  description: "The page you are looking for could not be found.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function NotFound() {
  return (
    <main id="content" className="min-h-screen flex items-center">
      <Container>
        <div className="py-24 max-w-xl">
          <p className="text-sm font-medium uppercase tracking-[0.2em] text-blue-700">
            404
          </p>
          <h1 className="mt-4 text-4xl font-bold text-black-900 dark:text-white-900 md:text-5xl">
            Page not found
          </h1>
          <p className="mt-4 text-base md:text-lg text-black-700 dark:text-white-700">
            The page you requested does not exist or may have moved.
          </p>
          <Link
            href="/"
            className="mt-8 inline-block rounded-md bg-blue-900 px-5 py-3 text-sm font-medium text-white-900 transition-opacity hover:opacity-90"
          >
            Back to home
          </Link>
        </div>
      </Container>
    </main>
  );
}
