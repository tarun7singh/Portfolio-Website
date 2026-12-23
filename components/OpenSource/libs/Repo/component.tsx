"use client";

import clsx from "clsx";
import { FC, useState } from "react";
import { FaGithub } from "react-icons/fa";
import { GoGitMerge } from "react-icons/go";

import { Props } from "./props";

const SHOW_MINIMUM_CONTRIBUTIONS = 2;

export const Repo: FC<Props> = ({
  repositoryName,
  repositoryContributions,
  className,
}: Props) => {
  const [expanded, setExpanded] = useState(false);

  const visibleContributions = expanded
    ? repositoryContributions
    : repositoryContributions.slice(0, SHOW_MINIMUM_CONTRIBUTIONS);

  if (!repositoryContributions.length) return null;

  return (
    <div className={clsx(className, "flex mt-4 mb-4")}>
      <FaGithub className="shrink-0 md:w-7 md:h-7" aria-hidden="true" />
      <div className="ml-4">
        <a
          href={repositoryContributions[0].repository_url}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span className="text-lg font-medium text-blue-700 capitalize">
            {repositoryName}
          </span>
        </a>
        <div>
          {visibleContributions.map((contribution) => (
            <div className="flex mt-2 items-center" key={contribution.url}>
              <GoGitMerge
                className="shrink-0 mr-2 md:w-4 md:h-6"
                style={{ color: "#9054F5" }}
                aria-hidden="true"
              />
              <a
                href={contribution.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="text-base capitalize border-b-2 border-dotted">
                  {contribution.title}
                </span>
              </a>
            </div>
          ))}
        </div>
        {repositoryContributions.length > SHOW_MINIMUM_CONTRIBUTIONS && (
          <div className="flex mt-2 items-center">
            <button
              type="button"
              className="text-xs capitalize border-b-2 border-dotted"
              onClick={() => setExpanded((prev) => !prev)}
            >
              {expanded ? "Show Less" : "Show More"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
