import { FC } from "react";

import { SectionHeader } from "./libs/SectionHeader";
import { Props } from "./props";

export const Section: FC<Props> = ({
  title,
  description,
  className,
  id,
  children,
}: Props) => {
  const headingId = id ? `${id}-heading` : undefined;

  return (
    <section
      id={id}
      aria-labelledby={headingId}
      className={className}
    >
      <SectionHeader
        title={title}
        description={description}
        headingId={headingId}
      />
      {children}
    </section>
  );
};
