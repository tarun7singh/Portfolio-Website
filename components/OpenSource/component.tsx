import { Container, Section } from "components";
import Link from "next/link";
import { FC } from "react";

import { Repo } from "./libs/Repo";
import { IContributions } from "./libs/Repo/props";

type OpenSourceProps = {
  contributions?: IContributions;
};

export const OpenSource: FC<OpenSourceProps> = ({ contributions = {} }) => {
  const repoNames = Object.keys(contributions);

  return (
    <Section
      id="open-source"
      className="mt-20 mb-16 md:mt-28"
      title={"Open Source Contributions"}
      description={
        "Selected merged pull requests across open source repositories."
      }
    >
      <Container className="mt-8">
        {repoNames.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {repoNames.map((repoName) => (
              <Repo
                key={repoName}
                repositoryName={repoName}
                repositoryContributions={contributions[repoName]}
              />
            ))}
          </div>
        ) : (
          <p className="text-base text-black-700 dark:text-white-700">
            Browse all contributions on GitHub or the dedicated open source
            page.
          </p>
        )}
        <div className="mt-6">
          <Link
            href="/open-source/"
            className="text-sm font-medium text-blue-700 underline underline-offset-4 hover:opacity-80 transition-opacity"
          >
            View all open source contributions &rarr;
          </Link>
        </div>
      </Container>
    </Section>
  );
};
