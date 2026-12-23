import clsx from "clsx";
import { FC } from "react";

import { Props } from "./props";

export const MediaIcon: FC<Props> = ({
  icon,
  href,
  className,
  ariaLabel,
  rel = "noopener noreferrer",
}: Props) => {
  return (
    <a
      href={href}
      target="_blank"
      rel={rel}
      className={clsx(
        "relative inline-block text-black-900 dark:text-white-900 transition-transform duration-200 hover:scale-125",
        className
      )}
      aria-label={ariaLabel}
    >
      {icon}
    </a>
  );
};
