import { HTMLAttributes } from "react";

import { SectionHeaderProps } from "./libs/SectionHeader";

export type Props = Omit<HTMLAttributes<HTMLElement>, "title"> &
  SectionHeaderProps;
