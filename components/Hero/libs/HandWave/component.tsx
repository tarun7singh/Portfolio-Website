import clsx from "clsx";
import { FC } from "react";

import { Props } from "./props";

export const HandWave: FC<Props> = ({ className }: Props) => {
  return (
    <span className={clsx("inline-block ml-3", className)} aria-hidden="true">
      👋
    </span>
  );
};
