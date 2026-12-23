import { Container, MediaIcon } from "components";
import Image from "next/image";
import { FC } from "react";
import { FaFilePdf, FaGithub, FaLinkedin, FaTwitter } from "react-icons/fa";

import { HandWave } from "./libs/HandWave";
import { HeroLink } from "./libs/HeroLink";

export const Hero: FC = () => {
  return (
    <Container className="pt-16 md:pt-12">
      <Image
        src="/images/me.webp"
        width="160"
        height="160"
        alt="Tarun Singh, Senior Software Engineer"
        className="w-40 h-40 border border-gray-700 rounded-full mt-28 md:w-34 md:h-34"
        priority
      />
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 mt-6 mb-6 md:mt-8 md:mb-8">
        <h1 className="text-4xl font-bold md:text-5xl text-black-900 dark:text-white-900">
          {"Hi, I'm Tarun Singh!"}
          <HandWave className="text-4xl md:text-5xl wave" />
        </h1>
        <span className="text-xl sm:text-2xl font-bold text-black-900 dark:text-white-900 text-right shrink-0 whitespace-nowrap">
          {"@ India 🇮🇳"}
        </span>
      </div>
      <p className="text-xl font-bold tracking-normal md:text-3xl text-black-700 dark:text-white-700">
        {"Senior Software Engineer"}{" "}
        <HeroLink title={"Criteria Corp"} href="https://www.criteriacorp.com" />
        <br />
        {"Building production AI systems and full-stack products"}
        <br />
        {"Previously a Full Stack Developer at"}{" "}
        <HeroLink title={"RBC"} href="https://rbcroyalbank.com" /> {", "}
        <HeroLink title={"SOTI"} href="https://soti.net" /> {", "}
        <HeroLink title={"Basebuild"} href="https://basebuild.com" /> {" & "}
        <HeroLink title="Kisan Network" href="https://kisannetwork.com" />{" "}
      </p>
      <div className="flex mt-8">
        <MediaIcon
          icon={<FaLinkedin className="w-6 h-6 md:w-7 md:h-7" />}
          href="https://www.linkedin.com/in/tarun7singh/"
          className="mr-4"
          ariaLabel="LinkedIn Profile"
          rel="me noopener noreferrer"
        />
        <MediaIcon
          icon={<FaGithub className="w-6 h-6 md:w-7 md:h-7" />}
          href="https://github.com/tarun7singh"
          className="mr-4"
          ariaLabel="Github profile"
          rel="me noopener noreferrer"
        />
        <MediaIcon
          icon={<FaTwitter className="w-6 h-6 md:w-7 md:h-7" />}
          href="https://twitter.com/tarun7singh"
          className="mr-4"
          ariaLabel="Twitter profile"
          rel="me noopener noreferrer"
        />
        <MediaIcon
          icon={<FaFilePdf className="w-6 h-6 md:w-7 md:h-7" />}
          href="/Resume.pdf"
          ariaLabel="Resume-PDF"
        />
      </div>
      <div className="mt-10">
        <p className="mb-2 text-base md:text-xl dark:text-white-700 text-black-700">
          {
            "I design and ship reliable software across AI, backend, and frontend systems."
          }
        </p>
        <p className="mb-2 text-base md:text-xl dark:text-white-700 text-black-700">
          {
            "My current stack includes TypeScript, React, Node.js, PHP/Laravel, AWS Bedrock, LangChain, MCP, MySQL, Redis, and Docker."
          }
        </p>
      </div>
    </Container>
  );
};
