"use client";

import Link from "next/link";

interface CdBackLinkProps {
  href: string;
  label?: string;
  className?: string;
}

export default function CdBackLink({ href, label = "cd . .", className = "" }: CdBackLinkProps) {
  return (
    <Link
      href={href}
      className={`group cursor-pointer font-medium text-neutral-500 flex items-center gap-2 w-fit ${className}`.trim()}>
      <span className="font-mono">{">"}</span>
      <span className="border-b border-neutral-300 dark:border-neutral-700 group-hover:border-black dark:group-hover:border-white group-hover:text-black dark:group-hover:text-white transition-all pb-[1px]">
        {label}
      </span>
    </Link>
  );
}
