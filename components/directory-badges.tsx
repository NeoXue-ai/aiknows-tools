"use client";

import { useEffect, useRef, useState } from "react";

type FallbackBadgeProps = {
  href: string;
  src: string;
  alt: string;
  label: string;
  width: number;
  height: number;
};

function ExternalBadge({
  href,
  src,
  alt,
  label,
  width,
  height,
}: FallbackBadgeProps) {
  const imgRef = useRef<HTMLImageElement>(null);
  const [broken, setBroken] = useState(false);

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) {
      setBroken(true);
    }
  }, []);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      className="inline-flex min-h-10 items-center transition-opacity hover:opacity-85"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading="lazy"
        decoding="async"
        onError={() => setBroken(true)}
        className={broken ? "hidden" : "h-10 w-auto"}
      />
      {broken ? (
        <span className="inline-flex h-10 flex-col justify-center rounded-lg border border-border bg-card px-3.5 leading-tight transition-colors hover:border-accent/40">
          <span className="text-[9px] font-medium uppercase tracking-wider text-muted-foreground">
            Featured on
          </span>
          <span className="text-xs font-semibold text-foreground">{label}</span>
        </span>
      ) : null}
    </a>
  );
}

export function DirectoryBadges() {
  return (
    <div
      className="mt-10 flex flex-wrap items-center gap-3 border-t border-border/70 pt-6"
      aria-label="Featured directories"
    >
      <span className="mr-1 text-xs text-muted-foreground">Featured on</span>
      <ExternalBadge
        href="https://thesaasdir.com/product/aiknows/"
        src="https://thesaasdir.com/badge.svg"
        alt="Featured on SaaS & AI Product Directory"
        label="SaaS & AI Product Directory"
        width={220}
        height={48}
      />
      <ExternalBadge
        href="https://theaitoolsdir.com/product/aiknows/"
        src="https://theaitoolsdir.com/badge.svg"
        alt="Featured on AI Tools Directory"
        label="AI Tools Directory"
        width={220}
        height={48}
      />
      <a
        href="https://twelve.tools"
        target="_blank"
        rel="noopener"
        className="inline-flex min-h-10 items-center transition-opacity hover:opacity-85"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://twelve.tools/badge0-white.svg"
          alt="Featured on Twelve Tools"
          width={200}
          height={54}
          loading="lazy"
          decoding="async"
          className="h-10 w-auto dark:hidden"
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://twelve.tools/badge0-dark.svg"
          alt="Featured on Twelve Tools"
          width={200}
          height={54}
          loading="lazy"
          decoding="async"
          className="hidden h-10 w-auto dark:block"
        />
      </a>
    </div>
  );
}
