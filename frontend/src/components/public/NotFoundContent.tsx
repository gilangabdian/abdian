"use client";

import { useEffect } from "react";
import NProgress from "nprogress";
import CdBackLink from "@/components/global/CdBackLink";

export default function NotFoundContent() {
  useEffect(() => {
    NProgress.done();
  }, []);

  return (
    <section className="flex-grow flex justify-center px-6 w-full font-sans text-black dark:text-white -mt-8 md:-mt-2 pt-16 md:pt-24 pb-8 md:pb-12 transition-colors duration-300">
      <div className="w-full max-w-[560px] flex flex-col mx-auto mt-4 md:mt-10 text-left">
        <div className="mb-6 md:mb-10">
          <h1 className="text-[24px] font-normal leading-snug tracking-tight text-black dark:text-white">
            404
          </h1>
        </div>
        <p className="text-[16px] leading-[24px] font-normal text-[#404040] dark:text-[#a3a3a3]">
          sorry, the page is not available
        </p>
        <CdBackLink href="/" className="mt-8 md:mt-10" />
      </div>
    </section>
  );
}
