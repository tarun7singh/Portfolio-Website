import { HTMLAttributes, ReactElement } from "react";

export type Props = HTMLAttributes<HTMLAnchorElement> & {
  name: string;
  icon: ReactElement<{
    className?: string;
    "aria-hidden"?: boolean;
    title?: string;
  }>;
  href: string;
};
