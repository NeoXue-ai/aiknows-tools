"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";
import { useRouter } from "next/navigation";

const SUGGESTIONS = [
  { label: "Image & video", href: "/categories/image-video" },
  { label: "Writing", href: "/categories/writing-content" },
  { label: "Coding", href: "/categories/code-development" },
  { label: "Productivity", href: "/categories/productivity" },
  { label: "Photo editors", href: "/categories/ai-photo-editor" },
  { label: "Meeting notes", href: "/categories/ai-note-taker" },
];

export function HeroSearch() {
  const router = useRouter();
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = value.trim();
    router.push(query ? `/search?q=${encodeURIComponent(query)}` : "/tools");
  }

  return (
    <div className="mx-auto mt-7 w-full max-w-[660px] sm:mt-8">
      <form onSubmit={onSubmit} role="search" className="flex h-[62px] items-center gap-3 rounded-2xl border border-input bg-card p-2 pl-4 shadow-[0_6px_24px_rgba(32,39,34,0.045)] transition-[border-color,box-shadow] focus-within:border-accent focus-within:shadow-[0_0_0_3px_var(--emphasis)] sm:h-[66px] sm:pl-5">
        <Search aria-hidden className="h-5 w-5 shrink-0 text-muted-foreground" strokeWidth={1.6} />
        <label htmlFor="hero-search" className="sr-only">Search AI tools</label>
        <input id="hero-search" ref={inputRef} type="search" value={value} onChange={(event) => setValue(event.target.value)} placeholder="Search AI tools or tasks..." className="min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground focus-visible:outline-none sm:text-[15px]" />
        <kbd className="hidden shrink-0 rounded-md border border-border bg-background px-1.5 py-1 text-[11px] font-medium text-muted-foreground sm:block">⌘ K</kbd>
        <button type="submit" aria-label="Search tools" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-colors hover:bg-primary/90 sm:h-12 sm:w-12">
          <ArrowRight aria-hidden className="h-5 w-5" />
        </button>
      </form>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs">
        <span className="mr-1 text-muted-foreground">Try:</span>
        {SUGGESTIONS.map((suggestion) => (
          <Link
            key={suggestion.href}
            href={suggestion.href}
            className="inline-flex min-h-8 items-center rounded-full border border-border bg-card px-3 py-1 text-muted-foreground transition-colors hover:border-accent/35 hover:text-accent"
          >
            {suggestion.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
