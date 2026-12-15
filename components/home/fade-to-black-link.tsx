"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { dkButtonClassName } from "@/components/dk/ui";

type Props = {
  href: string;
  children: ReactNode;
  className?: string;
  dataDk?: string;
};

/** CTA que cubre la navegación con un fundido a negro de 400 ms. */
export function FadeToBlackLink({ href, children, className, dataDk }: Props) {
  const router = useRouter();
  const [fading, setFading] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    [],
  );

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.currentTarget.target === "_blank"
    ) {
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    event.preventDefault();
    if (fading) return;

    setFading(true);
    timer.current = window.setTimeout(() => router.push(href), 400);
  };

  return (
    <>
      <Link href={href} onClick={handleClick} data-dk={dataDk} className={dkButtonClassName("ghost", className)}>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -translate-x-[110%] bg-[linear-gradient(105deg,transparent_35%,rgba(255,255,255,.7)_50%,transparent_65%)] transition-transform duration-700 group-hover:translate-x-[110%]"
        />
        <span className="relative">{children}</span>
      </Link>
      {fading && <div className="dk-home-fade-curtain fixed inset-0 z-[100] bg-[#050506]" aria-hidden="true" />}
    </>
  );
}
