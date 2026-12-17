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
      <span className="link-underline group-hover:text-black dark:group-hover:text-white">
        {label}
      </span>
    </Link>
  );
}
