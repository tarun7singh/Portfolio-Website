import { cloneElement, FC } from "react";

import { Props } from "./props";

export const Skill: FC<Props> = ({ name, icon, href }: Props) => {
  return (
    <a
      className="block pt-3 pb-2 text-center dark:bg-gray-900 rounded-md bg-whiteTheme transition-transform duration-200 hover:-translate-y-1"
      style={{
        boxShadow: "0px 4px 20px rgba(0, 0, 0, 0.1)",
      }}
      target="_blank"
      href={href}
      rel="noopener noreferrer"
      aria-label={name}
    >
      {cloneElement(icon, {
        className: "mx-auto w-9 h-9",
        "aria-hidden": true,
        title: name,
      })}
      <p className="mt-2 text-base font-medium text-black-700 dark:text-white-700">
        {name}
      </p>
    </a>
  );
};
