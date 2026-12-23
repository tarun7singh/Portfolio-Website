import { HTMLAttributes } from "react";

export type Props = HTMLAttributes<HTMLAnchorElement> & {
  icon: React.ReactElement;
  href: string;
  ariaLabel: string;
  rel?: string;
};
