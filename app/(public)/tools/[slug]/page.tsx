import { ToolGuideSections } from "@/features/catalog/components/tool-guide";
import { relatedTools } from "@/features/catalog/related";
import {
  buildTitle,
  cleanText,
  deriveMetaDescription,
} from "@/features/catalog/seo";
import Link from "next/link";
import Image from "next/image";
import { pageMetadata } from "@/lib/seo/metadata";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowUpRight, ExternalLink } from "lucide-react";
import { BreadcrumbNav } from "@/components/breadcrumb-nav";
import { ToolLogo } from "@/components/tool-logo";
import {
  categoryName,
  toolJsonLd,
  breadcrumbJsonLd,
} from "@/lib/seo/tool-schema";
import { getPublicToolBySlug, getPublicTools } from "@/features/catalog/server";
import { slugifySub } from "@/lib/subcategories";
import { type EditorialLink } from "@/lib/editorial-content";
import { siteUrl } from "@/lib/site";
import { cn } from "@/lib/utils";
import type { Tool } from "@/features/catalog/types";

const R2_HOST = "pub-459c6f6553344cc393826444731f5707.r2.dev";

export async function generateStaticParams() {
  const tools = await getPublicTools();
  return tools.map((tool) => ({ slug: tool.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const tool = await getPublicToolBySlug(slug);
  if (!tool) return { title: "Tool not found" };

  return pageMetadata({
    title: buildTitle(tool),
    description: deriveMetaDescription(tool),
    path: `/tools/${slug}`,
    useRouteImage: true,
  });
}

function extractDomain(url: string): string | null {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
}

type Faq = { question: string; answer: string };

function summarizePeer(tool: Tool): string | null {
  const raw = tool.editorial?.seo?.description || tool.tagline || tool.description;
  if (!raw) return null;
  const text = cleanText(raw);
  if (!text) return null;
  const firstSentence = text.match(/^.+?[.!?](?=\s|$)/);
  if (firstSentence && firstSentence[0].length <= 180) return firstSentence[0];
  if (text.length <= 165) return text;
  const clipped = text.slice(0, 160).replace(/\s+\S*$/, "").replace(/[,:;—–-]+$/, "");
  return clipped ? `${clipped}.` : null;
}

function deriveFAQs(
  tool: Tool,
  categoryLabel: string,
  domain: string | null,
  alternatives: Tool[],
): Faq[] {
  const name = tool.name;
  const tagline = tool.tagline?.trim();
  const description = tool.description?.trim();
  const pricingDetail = tool.pricing_detail?.trim();

  const faqs: Faq[] = [];
  // The About section already states what the product is. Answering "What is
  // X?" with that same sentence printed the paragraph twice on the page, so the
  // definition question is only derived when there is no description to show.
  if (!description)
    faqs.push({
      question: `What is ${name}?`,
      answer:
        tagline || description || `${name} is listed under ${categoryLabel}.`,
    });
  if (pricingDetail)
    faqs.push({
      question: `What does ${name} cost?`,
      answer: `The recorded pricing model is ${pricingDetail}. Check the official website for current plans, free limits and billing terms.`,
    });
  if (alternatives.length > 0) {
    const names = alternatives
      .slice(0, 4)
      .map((item) => item.name)
      .join(", ");
    faqs.push({
      question: `What are the alternatives to ${name}?`,
      answer: `Similar ${tool.sub ?? categoryLabel} options on AIKnows include ${names}. Compare their overviews, recorded pricing models, and official links in the alternatives section above.`,
    });
  }
  faqs.push({
    question: `Where can I use ${name}?`,
    answer: `Visit ${domain || tool.url} using the official website link on this page. Check its supported platforms and access requirements before signing up.`,
  });
  return faqs;
}

export default async function ToolDetailPage({ params }: Props) {
  const { slug } = await params;
  const tool = await getPublicToolBySlug(slug);
  if (!tool) notFound();

  const allTools = await getPublicTools();
  const related = relatedTools(allTools, tool);
  const category = categoryName(tool.primary_category);
  const domain = extractDomain(tool.url);
  const toolJsonLdBlock = toolJsonLd({ tool, categoryName: category, siteUrl });
  const breadcrumbJsonLdBlock = breadcrumbJsonLd(
    [
      { label: "Home", href: "/" },
      { label: category, href: `/categories/${tool.primary_category}` },
      ...(tool.sub && tool.subcategory
        ? [{ label: tool.sub, href: `/categories/${tool.subcategory}` }]
        : []),
      { label: tool.name },
    ],
    siteUrl,
  );
  const faqs = tool.editorial?.guide
    ? (tool.editorial.faqs ?? [])
    : [
        ...deriveFAQs(tool, category, domain, related),
        ...(tool.editorial?.faqs ?? []),
      ];
  const editorial = tool.editorial ?? null;
  const descriptionText = tool.description?.trim() ?? "";
  const taglineText = tool.tagline?.trim() ?? "";
  // Most imported records reuse the tagline as the description. Rendering both
  // printed the same sentence twice per page — under the H1 and again under
  // "About" — so the hero tagline is dropped when it only repeats the body copy.
  const descriptionRepeatsTagline =
    descriptionText !== "" &&
    taglineText !== "" &&
    descriptionText.replace(/\s+/g, " ") === taglineText.replace(/\s+/g, " ");

  return (
    <div className="mx-auto w-full max-w-[1200px] px-5 py-10 sm:px-8 md:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(toolJsonLdBlock).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLdBlock).replace(
            /</g,
            "\\u003c",
          ),
        }}
      />
      {/* Audit P5: Google retired FAQPage rich snippets in 2026 — emitting
          FAQPage JSON-LD is now wasted signal. The on-page <details> FAQ
          stays for users; we just stop marking it up. */}

      <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
        <BreadcrumbNav
          segments={[
            { label: "All tools", href: "/tools" },
            { label: category, href: `/categories/${tool.primary_category}` },
            { label: tool.name },
          ]}
        />
        <Link
          href={`/categories/${tool.primary_category}`}
          className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-3.5 py-2 text-xs font-medium text-foreground transition-colors hover:border-accent/30 hover:text-accent"
        >
          Browse {category}
          <ArrowUpRight className="h-3 w-3" />
        </Link>
      </div>

      {/* Header — text identity on left, screenshot evidence on right */}
      <header className="mt-10 grid items-center gap-8 border-b border-border pb-10 lg:grid-cols-[minmax(0,1fr)_25rem] lg:gap-16">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-muted-foreground">
            <Link
              href={`/categories/${tool.primary_category}`}
              className="text-accent transition-colors hover:text-foreground"
            >
              {category}
            </Link>
            {tool.sub && (
              <>
                <span className="text-border">/</span>
                <Link
                  href={`/categories/${slugifySub(tool.sub)}`}
                  className="transition-colors hover:text-foreground"
                >
                  {tool.sub}
                </Link>
              </>
            )}
            {domain && (
              <>
                <span className="text-border">·</span>
                <span>{domain}</span>
              </>
            )}
            {tool.is_verified && (
              <>
                <span className="text-border">·</span>
                <span className="text-accent">Verified</span>
              </>
            )}
            {tool.is_featured && (
              <>
                <span className="text-border">·</span>
                <span>Featured</span>
              </>
            )}
          </div>

          <div className="mt-5 flex min-w-0 items-center gap-4">
            <ToolLogo name={tool.name} logoUrl={tool.logo_url} size="lg" />
            <h1 className="min-w-0 text-balance text-4xl font-semibold tracking-[-0.045em] [overflow-wrap:anywhere] sm:text-5xl">
              {tool.name}
            </h1>
          </div>

          {taglineText && !descriptionRepeatsTagline ? (
            <p className="mt-5 max-w-2xl text-pretty text-base leading-7 text-muted-foreground">
              {tool.tagline}
            </p>
          ) : null}

          <div className="mt-7 flex flex-wrap items-center gap-5">
            <a
              href={tool.url}
              target="_blank"
              rel="noopener noreferrer"
              className="action-primary"
            >
              Visit website
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        {/* Screenshot — visual evidence next to the name */}
        <figure className="min-w-0 rounded-2xl border border-border bg-card p-3">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-border/60 bg-secondary">
            {tool.screenshot_url ? (
              tool.screenshot_url.includes(R2_HOST) ? (
                <Image
                  src={tool.screenshot_url}
                  alt={`${tool.name} screenshot`}
                  fill
                  preload
                  sizes="(max-width: 1024px) 100vw, 400px"
                  className="object-cover object-top"
                />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={tool.screenshot_url}
                  alt={`${tool.name} screenshot`}
                  fetchPriority="high"
                  className="h-full w-full object-cover object-top"
                />
              )
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-3 text-accent">
                <span className="flex h-16 w-16 items-center justify-center rounded-2xl border border-accent/10 bg-card text-2xl font-semibold">
                  {tool.name.slice(0, 1).toUpperCase()}
                </span>
                <span className="text-xs text-muted-foreground">
                  Preview unavailable
                </span>
              </div>
            )}
          </div>
          <figcaption className="px-1 pb-1 pt-3 text-xs text-muted-foreground">
            Website preview
          </figcaption>
        </figure>
      </header>

      {/* 2-col grid — article + sidebar */}
      <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-16">
        <article className="min-w-0 space-y-12">
          {/* About — the description lives here once, under its own heading */}
          <section id="sec-about" className="scroll-mt-24">
            <h2 className="text-xl font-semibold tracking-[-0.02em]">
              About {tool.name}
            </h2>
            <div className="mt-4 space-y-4 text-pretty leading-7 text-foreground/90">
              {descriptionText ? (
                <p className="whitespace-pre-line">{tool.description}</p>
              ) : (
                <p className="text-muted-foreground">
                  A detailed description hasn&apos;t been added yet. Visit the
                  official website to learn more about {tool.name}.
                </p>
              )}
            </div>
          </section>

          <ToolGuideSections tool={tool} tools={allTools} />

          {/* Editorial comparison — rendered only when data exists */}
          {editorial?.comparison && (
            <section id="sec-compare" className="scroll-mt-24">
              <div className="flex items-baseline justify-between gap-4">
                <h2 className="text-xl font-semibold tracking-[-0.02em]">
                  {editorial.comparison.heading}
                </h2>
                <span className="text-xs text-muted-foreground">Editorial</span>
              </div>
              <div className="mt-4 space-y-4 text-pretty leading-7 text-foreground/90">
                {editorial.comparison.paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
              {editorial.comparison.points &&
                editorial.comparison.points.length > 0 && (
                  <ul className="mt-5 divide-y divide-border border-y border-border">
                    {editorial.comparison.points.map((pt) => (
                      <li
                        key={pt.label}
                        className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-baseline sm:gap-6"
                      >
                        <span className="shrink-0 text-xs font-medium text-accent sm:w-36">
                          {pt.label}
                        </span>
                        <span className="text-sm leading-6 text-foreground/90">
                          {pt.text}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
            </section>
          )}

          {!!editorial?.externalLinks?.length && (
            <section id="sec-resources" className="scroll-mt-24">
              <h2 className="text-xl font-semibold tracking-[-0.02em]">
                Official sources & resources
              </h2>
              <ul className="mt-4 space-y-3">
                {editorial.externalLinks.map((link: EditorialLink) => (
                  <li key={link.url} className="text-sm leading-6">
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:text-accent hover:decoration-accent/50"
                    >
                      {link.label}
                      <ArrowUpRight className="ml-1 inline h-3 w-3 align-[-1px]" />
                    </a>
                    <span className="text-muted-foreground">
                      {" "}
                      — {link.context}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Alternatives — rendered for non-guide pages using task-matched peers */}
          {!editorial?.guide && related.length > 0 && (
            <section id="sec-alternatives" className="scroll-mt-24">
              <div className="flex flex-wrap items-baseline justify-between gap-3">
                <h2 className="text-xl font-semibold tracking-[-0.02em]">
                  Alternatives to {tool.name}
                </h2>
                <Link
                  href={`/categories/${tool.subcategory ?? tool.primary_category}`}
                  className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
                >
                  Browse all {tool.sub ?? category}
                  <ArrowUpRight className="h-3 w-3" />
                </Link>
              </div>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Compare similar {tool.sub ?? category} tools listed on AIKnows.
              </p>
              <ul className="mt-4 divide-y divide-border border-y border-border">
                {related.slice(0, 6).map((peer) => {
                  const summary = summarizePeer(peer);
                  return (
                    <li key={peer.slug} className="py-4">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <Link
                          href={`/tools/${peer.slug}`}
                          className="font-medium text-accent hover:underline"
                        >
                          {peer.name} →
                        </Link>
                        {peer.pricing_detail && (
                          <span className="rounded-full border border-border bg-secondary/50 px-2.5 py-0.5 text-xs text-muted-foreground">
                            {peer.pricing_detail}
                          </span>
                        )}
                      </div>
                      {summary && (
                        <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                          {summary}
                        </p>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {/* FAQs */}
          <section id="sec-faq" className="scroll-mt-24">
            <h2 className="text-xl font-semibold tracking-[-0.02em]">
              Common questions
            </h2>
            <div className="mt-4 border-y border-border">
              {faqs.map((faq) => (
                <details
                  key={faq.question}
                  className="group border-b border-border last:border-b-0"
                >
                  <summary className="flex cursor-pointer items-baseline justify-between gap-3 py-3.5 text-[15px] font-medium text-foreground transition-colors hover:text-accent">
                    <span>{faq.question}</span>
                    <span
                      aria-hidden
                      className="shrink-0 text-base text-muted-foreground/60 transition-transform group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <p className="pb-4 pr-8 text-pretty leading-7 text-muted-foreground">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </section>
        </article>

        {/* Sticky sidebar — snapshot + related */}
        <aside className="lg:sticky lg:top-24 lg:self-start space-y-6">
          <section className="rounded-2xl border border-border bg-card p-6">
            <p className="text-sm font-semibold text-foreground">At a glance</p>
            <dl className="mt-4 space-y-2.5 text-sm">
              <SidebarField
                label="Domain"
                value={domain ?? "Not recorded"}
                mono
              />
              {typeof tool.dr === "number" && (
                <SidebarField label="DR" value={String(tool.dr)} mono />
              )}
              <SidebarField label="Category" value={category} />
              {tool.sub && <SidebarField label="Sub" value={tool.sub} />}
              {tool.pricing_detail && (
                <SidebarField label="Pricing" value={tool.pricing_detail} />
              )}
              {tool.is_verified && (
                <SidebarField label="Verification" value="Reviewed" />
              )}
              {tool.is_featured && (
                <SidebarField label="Editorial" value="Featured" />
              )}
              {tool.source && (
                <div className="flex items-baseline justify-between gap-3">
                  <dt className="text-xs text-muted-foreground">Source</dt>
                  <dd className="truncate text-right text-sm text-foreground">
                    {tool.source.startsWith("http") ? (
                      <a
                        href={tool.source}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline decoration-border underline-offset-4 transition-colors hover:text-accent hover:decoration-accent/50"
                      >
                        {tool.source}
                      </a>
                    ) : (
                      tool.source
                    )}
                  </dd>
                </div>
              )}
              {(() => {
                const recorded = formatDate(tool.published_at);
                return recorded ? (
                  <SidebarField label="Recorded" value={recorded} mono />
                ) : null;
              })()}
              {tool.tags.length > 0 && (
                <div className="border-t border-border pt-2.5">
                  <dt className="text-xs text-muted-foreground">Tags</dt>
                  <dd className="mt-1.5 flex flex-wrap gap-1.5">
                    {tool.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-border bg-secondary/50 px-2.5 py-1 text-xs text-muted-foreground"
                      >
                        {tag}
                      </span>
                    ))}
                  </dd>
                </div>
              )}
            </dl>
          </section>

          {related.length > 0 && (
            <section className="rounded-2xl border border-border bg-card p-6">
              <p className="text-sm font-semibold text-foreground">
                Related tools
              </p>
              <ul className="mt-3 divide-y divide-border">
                {related.slice(0, 5).map((r) => (
                  <li key={r.slug} className="py-2.5 first:pt-0 last:pb-0">
                    <Link
                      href={`/tools/${r.slug}`}
                      className="group flex items-baseline justify-between gap-2"
                    >
                      <span className="truncate text-sm font-medium text-foreground transition-colors group-hover:text-accent">
                        {r.name}
                      </span>
                      {typeof r.dr === "number" && (
                        <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                          DR {r.dr}
                        </span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                href={`/categories/${tool.primary_category}`}
                className="mt-3 inline-flex items-center gap-1 border-t border-border pt-3 text-xs text-muted-foreground transition-colors hover:text-foreground"
              >
                See all {category} entries
                <ArrowUpRight className="h-3 w-3" />
              </Link>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}

function SidebarField({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd
        className={cn(
          "truncate text-right text-sm text-foreground",
          mono && "tabular-nums",
        )}
      >
        {value}
      </dd>
    </div>
  );
}

function formatDate(value: string | null | undefined): string | null {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString().slice(0, 10);
}
