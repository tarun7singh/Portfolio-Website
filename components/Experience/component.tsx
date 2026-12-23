import { Container, Section } from "components";
import { FC } from "react";

const experience = [
  {
    title: "Senior Software Engineer",
    place: "Criteria Corp",
    date: "Feb 2025 - Present",
  },
  {
    title: "Senior Full Stack Web Developer",
    place: "RBC",
    date: "Dec 2023 - Feb 2025",
  },
  {
    title: "Full Stack Web Developer",
    place: "Neuravue",
    date: "Mar 2022 - Aug 2023",
  },
  {
    title: "Full Stack Web Developer",
    place: "SOTI Inc",
    date: "Jan 2023 - Aug 2023",
  },
  {
    title: "Full Stack Web Developer",
    place: "Basebuild",
    date: "May 2022 - May 2023",
  },
  {
    title: "Full Stack Web Developer",
    place: "Kisan Network",
    date: "Aug 2020 - Aug 2021",
  },
  {
    title: "Software Engineer",
    place: "Dockendale Ship Management, Mumbai",
    date: "Dec 2018 - Dec 2019",
  },
];

export const Experience: FC = () => {
  return (
    <Section
      id="experience"
      className="mt-20 mb-16 md:mt-28"
      title={"Experience"}
      description={
        "Here are some great companies I had the honour to join for working with."
      }
    >
      <Container className="mt-14">
        <ol className="grid grid-cols-1 gap-y-10 md:grid-cols-2 md:gap-x-10 max-w-screen-sm">
          {experience.map((item) => (
            <li
              key={`${item.place}-${item.date}`}
              className="relative flex items-start border-l-2 border-white-700 dark:border-white-300 pl-6"
            >
              <span
                aria-hidden="true"
                className="absolute -left-[5px] top-2 h-2 w-2 rounded-full bg-gray-700 dark:bg-white-700"
              />
              <div className="dark:text-white-700 text-black-700">
                <h3 className="text-base font-medium text-black-900 dark:text-white-900">
                  {item.title}
                </h3>
                <p className="text-base">{item.place}</p>
                <p className="flex items-center text-sm mt-0.5 dark:text-white-500">
                  {item.date}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </Section>
  );
};
