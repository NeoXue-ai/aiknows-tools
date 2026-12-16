import { toToolSummary } from "@/features/catalog/query";
import { subBySlug, subsForLegacy } from "@/features/catalog/taxonomy";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Asterisk,
  BookOpen,
  ChartNoAxesCombined,
  Code2,
  FileText,
  Image,
  PenLine,
  SearchCheck,
  ShoppingBag,
  Workflow,
} from "lucide-react";
import { pageMetadata, siteUrl } from "@/lib/seo/metadata";
import {
  countSubs,
  getPublicCatalogSummary,
} from "@/features/catalog/server";
import {
  CATEGORIES,
  categoryName,
  directoryItemListJsonLd,
} from "@/lib/seo/tool-schema";
import { HeroSearch } from "@/components/hero-search";
import {
  HomeToolShelf,
  type HomeToolSection,
} from "@/components/home-tool-shelf";
import { ToolLogo } from "@/components/tool-logo";
import { ROUTES } from "@/lib/routes";
import type { Tool } from "@/features/catalog/types";

const STARTER_SLUGS = [
  "claude",
  "cursor",
  "midjourney",
  "chatgpt",
  "perplexity-search",
  "runway",
];
const CATEGORY_PICKS: Record<string, string[]> = {
  "writing-content": [
    "notion-ai",
    "jasper",
    "grammarly",
    "copy-ai",
    "writesonic",
    "rephrazy",
  ],
  "image-video": [
    "midjourney",
    "runway",
    "suno",
    "elevenlabs",
    "ideogram",
    "pika-video",
  ],
  "code-development": [
    "cursor",
    "github-copilot",
    "lovable",
    "v0",
    "bolt-new",
    "replit",
  ],
  productivity: [
    "claude",
    "chatgpt",
    "n8n",
    "zapier",
    "make",
    "akiflow",
  ],
  "seo-marketing": [
    "meltwater",
    "persado",
    "hubspot",
    "semrush",
    "unbounce-ai",
    "u2l-ai",
  ],
  "research-data": ["perplexity-search", "notebooklm", "elicit", "consensus"],
};
const FEATURED_GUIDE_SLUGS = [
  "cursor",
  "claude",
  "321camera",
  "akiflow",
  "fireflies-ai",
  "meltwater",
];
const POPULAR_TASK_SLUGS = [
  "ai-image-generator",
  "ai-video-generator",
  "ai-photo-editor",
  "ai-writer",
  "ai-chatbot",
  "developer-tools",
  "ai-voice-generator",
  "ai-note-taker",
  "ai-graphic-design",
  "ai-marketing",
  "ai-analytics",
  "ai-search-engine",
];
const TAB_CATEGORIES = [
  { slug: "writing-content", label: "Writing" },
  { slug: "image-video", label: "Image & video" },
  { slug: "code-development", label: "Coding" },
  { slug: "productivity", label: "Productivity" },
  { slug: "seo-marketing", label: "Marketing" },
  { slug: "research-data", label: "Research" },
];
const CATEGORY_PRESENTATION = [
  {
    slug: "image-video",
    title: "Image & Video",
    copy: "Images, video generation, voice, and visual editing.",
    icon: Image,
  },
  {
    slug: "code-development",
    title: "Code & Development",
    copy: "AI editors, app builders, testing, and developer APIs.",
    icon: Code2,
  },
  {
    slug: "writing-content",
    title: "Writing & Content",
    copy: "Drafting, editing, summarizing, and multilingual copy.",
    icon: PenLine,
  },
  {
    slug: "productivity",
    title: "Productivity & Automation",
    copy: "Time blocking, meeting notes, workflows, and daily focus.",
    icon: Workflow,
  },
  {
    slug: "seo-marketing",
    title: "SEO & Marketing",
    copy: "Campaign intelligence, SEO audits, links, and analytics.",
    icon: SearchCheck,
  },
  {
    slug: "research-data",
    title: "Research & Data",
    copy: "Cited AI search, literature synthesis, and data tools.",
    icon: BookOpen,
  },
  {
    slug: "business-analytics",
    title: "Business & Analytics",
    copy: "Finance automation, reporting dashboards, and operations.",
    icon: ChartNoAxesCombined,
  },
  {
    slug: "ecommerce-sales",
    title: "E-Commerce & Sales",
    copy: "Storefront tools, CRM intelligence, and customer support.",
    icon: ShoppingBag,
  },
];

function selectTools(tools: Tool[], slugs: string[], count = 6) {
  const selected = slugs.flatMap((slug) => {
    const tool = tools.find((item) => item.slug === slug);
    return tool ? [tool] : [];
  });
  return selected.slice(0, count).map(toToolSummary);
}

export async function generateMetadata(): Promise<Metadata> {
  const { toolCount } = await getPublicCatalogSummary();
  return pageMetadata({
    title: `AI Tools Directory — Compare ${toolCount.toLocaleString()} Tools | AIKnows`,
    description: `Discover and compare ${toolCount.toLocaleString()} AI tools on AIKnows for writing, coding, design, and research—with pricing models, alternatives, and guides.`,
    path: "/",
    useRouteImage: true,
    absoluteTitle: true,
  });
}

export default async function Home() {
  const { tools, toolCount } = await getPublicCatalogSummary();
  const subCounts = countSubs(tools);
  const activeSubCount = [...subCounts.values()].filter((n) => n > 0).length;
  const guideCount = tools.filter((tool) => tool.editorial?.guide).length;

  const starterTools = selectTools(tools, STARTER_SLUGS);
  const sections: HomeToolSection[] = [
    { slug: "all", label: "Start here", count: toolCount, tools: starterTools },
    ...TAB_CATEGORIES.map((category) => {
      const categoryTools = tools.filter(
        (tool) => tool.primary_category === category.slug,
      );
      return {
        ...category,
        count: categoryTools.length,
        tools: selectTools(categoryTools, CATEGORY_PICKS[category.slug] ?? []),
      };
    }),
  ];

  const featuredGuides = FEATURED_GUIDE_SLUGS.flatMap((slug) => {
    const tool = tools.find((item) => item.slug === slug);
    return tool?.editorial?.guide ? [tool] : [];
  });

  const popularTasks = POPULAR_TASK_SLUGS.flatMap((slug) => {
    const sub = subBySlug(slug);
    const count = tools.filter((tool) => tool.subcategory === slug).length;
    return sub && count > 0 ? [{ slug, name: sub.name, count }] : [];
  });

  const featuredRoutes = ROUTES.slice(0, 3);

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "AIKnows",
    alternateName: ["aiknows.tools", "AI Knows"],
    url: siteUrl,
    potentialAction: {
      "@type": "SearchAction",
      target: `${siteUrl}/search?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
  const featuredListJsonLd = directoryItemListJsonLd({
    tools: starterTools,
    siteUrl,
    name: "AI tools to explore",
    description:
      "A selection of AI tools for writing, design, development, and research.",
  });

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(websiteJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(featuredListJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      {/* Hero — compact vertical rhythm so discovery shelf peeks into first viewport */}
      <section
        className="site-shell pb-10 pt-10 text-center sm:pb-12 sm:pt-14 lg:pb-12 lg:pt-16"
        aria-labelledby="home-title"
      >
        <p className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-[11px] font-medium text-accent sm:text-xs">
          <Asterisk aria-hidden className="h-3.5 w-3.5" /> AIKnows · Independent
          AI Tools Directory
        </p>
        <h1
          id="home-title"
          className="mx-auto mt-5 max-w-[860px] text-[40px] font-medium leading-[1.05] tracking-[-0.05em] sm:mt-6 sm:text-[58px] lg:text-[70px]"
        >
          Find the right AI tools.
          <br />
          <span className="font-serif text-[1.1em] font-normal italic tracking-[-0.04em] text-accent">
            Compare by task &amp; pricing.
          </span>
        </h1>
        <p className="mx-auto mt-4 max-w-[540px] text-sm leading-6 text-muted-foreground sm:mt-5 sm:text-base sm:leading-7">
          Browse {toolCount.toLocaleString()} AI tools for writing, coding,
          design, and research—with pricing models, similar alternatives, and
          source-backed guides.
        </p>
        <HeroSearch />
        <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] text-muted-foreground sm:mt-7 sm:text-xs">
          <span>
            <span className="font-medium tabular-nums text-foreground">
              {toolCount.toLocaleString()}
            </span>{" "}
            tools indexed
          </span>
          <span aria-hidden className="h-1 w-1 rounded-full bg-border" />
          <span>
            <span className="font-medium tabular-nums text-foreground">
              {CATEGORIES.length}
            </span>{" "}
            categories
          </span>
          <span aria-hidden className="h-1 w-1 rounded-full bg-border" />
          <span>
            <span className="font-medium tabular-nums text-foreground">
              {activeSubCount}
            </span>{" "}
            task guides
          </span>
          <span aria-hidden className="h-1 w-1 rounded-full bg-border" />
          <span>
            <span className="font-medium tabular-nums text-foreground">
              {guideCount}
            </span>{" "}
            sourced tool reviews · AIKnows
          </span>
        </div>
      </section>

      {/* Section 2: Interactive Discovery Shelf */}
      <HomeToolShelf sections={sections} />

      {/* Section 3: Source-backed Editorial Guides */}
      {featuredGuides.length > 0 && (
        <section
          className="border-t border-border bg-card/45 py-14 sm:py-18"
          aria-labelledby="home-guides-title"
        >
          <div className="site-shell">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="section-label mb-2">Source-backed guides</p>
                <h2
                  id="home-guides-title"
                  className="text-2xl font-medium tracking-[-0.045em] sm:text-[32px]"
                >
                  In-depth AI tool guides &amp; alternatives
                </h2>
                <p className="mt-1.5 max-w-xl text-sm leading-6 text-muted-foreground">
                  Structured tool breakdowns checked against official product
                  documentation—covering features, limitations, pricing access,
                  and vetted alternatives.
                </p>
              </div>
              <Link href="/tools" className="text-link">
                Browse all {toolCount.toLocaleString()} tools{" "}
                <ArrowRight aria-hidden className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-7 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {featuredGuides.map((tool) => {
                const checkedAt = tool.editorial?.guide?.checkedAt;
                const summary =
                  tool.editorial?.seo?.description ?? tool.tagline ?? "";
                return (
                  <Link
                    key={tool.slug}
                    href={`/tools/${tool.slug}`}
                    className="group flex h-full flex-col rounded-2xl border border-border bg-card p-5 transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-accent/30 hover:shadow-[0_12px_32px_-20px_rgb(32_39_34/0.18)]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <ToolLogo
                          name={tool.name}
                          logoUrl={tool.logo_url}
                          size="md"
                        />
                        <div className="min-w-0">
                          <h3 className="truncate text-[15px] font-semibold tracking-[-0.015em] text-foreground transition-colors group-hover:text-accent">
                            {tool.name}
                          </h3>
                          <p className="mt-0.5 truncate text-xs text-muted-foreground">
                            {tool.sub ?? categoryName(tool.primary_category)}
                          </p>
                        </div>
                      </div>
                      {tool.pricing_detail && (
                        <span
                          className={
                            tool.pricing_detail === "Free"
                              ? "shrink-0 rounded-full bg-emphasis px-2.5 py-0.5 text-[11px] font-medium text-emphasis-foreground"
                              : "shrink-0 rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-medium text-secondary-foreground"
                          }
                        >
                          {tool.pricing_detail}
                        </span>
                      )}
                    </div>

                    <p className="mt-3.5 line-clamp-2 text-[13px] leading-6 text-muted-foreground">
                      {summary}
                    </p>

                    <div className="mt-auto flex items-center justify-between gap-3 border-t border-border/70 pt-3.5 text-xs">
                      <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                        <FileText
                          aria-hidden
                          className="h-3.5 w-3.5 text-accent/80"
                        />
                        {checkedAt ? `Checked ${checkedAt}` : "Sourced guide"}
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium text-accent">
                        Read guide
                        <ArrowUpRight
                          aria-hidden
                          className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                        />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Section 4: Structured Category Cards + Task Buying Guides */}
      <section
        className="border-t border-border py-14 sm:py-18"
        aria-labelledby="home-categories-title"
      >
        <div className="site-shell">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="section-label mb-2">Browse by category</p>
              <h2
                id="home-categories-title"
                className="text-2xl font-medium tracking-[-0.045em] sm:text-[32px]"
              >
                Explore AI tools by category &amp; task
              </h2>
              <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                Eight core disciplines organized into {activeSubCount} specific
                task guides.
              </p>
            </div>
            <Link href="/categories" className="text-link">
              All categories <ArrowRight aria-hidden className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORY_PRESENTATION.map(({ slug, title, copy, icon: Icon }) => {
              const count = tools.filter(
                (tool) => tool.primary_category === slug,
              ).length;
              const topSubs = subsForLegacy(slug)
                .map((s) => ({
                  slug: s.slug,
                  name: s.name,
                  count: subCounts.get(s.name) ?? 0,
                }))
                .filter((s) => s.count > 0)
                .sort((a, b) => b.count - a.count)
                .slice(0, 2);

              return (
                <Link
                  key={slug}
                  href={`/categories/${slug}`}
                  className="group flex h-full flex-col rounded-2xl border border-border bg-card p-5 transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-accent/30 hover:shadow-[0_12px_32px_-20px_rgb(32_39_34/0.16)]"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-background text-accent">
                      <Icon
                        aria-hidden
                        className="h-5 w-5"
                        strokeWidth={1.6}
                      />
                    </span>
                    <span className="rounded-full bg-secondary px-2.5 py-0.5 text-[11px] font-medium tabular-nums text-secondary-foreground">
                      {count.toLocaleString()} tools
                    </span>
                  </div>
                  <h3 className="mt-4 text-[15px] font-semibold tracking-[-0.02em] text-foreground transition-colors group-hover:text-accent">
                    {title}
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-5 text-muted-foreground">
                    {copy}
                  </p>
                  {topSubs.length > 0 && (
                    <div className="mt-auto flex flex-wrap gap-1.5 pt-4">
                      {topSubs.map((sub) => (
                        <span
                          key={sub.slug}
                          className="rounded-full border border-border/80 bg-background px-2.5 py-0.5 text-[11px] text-muted-foreground"
                        >
                          {sub.name}
                        </span>
                      ))}
                    </div>
                  )}
                </Link>
              );
            })}
          </div>

          {popularTasks.length > 0 && (
            <div className="mt-9 rounded-2xl border border-border bg-card/60 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-medium text-foreground">
                  Popular task buying guides
                </p>
                <Link
                  href="/categories"
                  className="text-xs font-medium text-accent hover:underline"
                >
                  See all {activeSubCount} tasks →
                </Link>
              </div>
              <div className="mt-3.5 flex flex-wrap gap-2">
                {popularTasks.map((task) => (
                  <Link
                    key={task.slug}
                    href={`/categories/${task.slug}`}
                    className="inline-flex min-h-9 items-center gap-2 rounded-full border border-border bg-card px-3.5 py-1.5 text-[13px] text-foreground transition-colors hover:border-accent/35 hover:text-accent"
                  >
                    <span>{task.name}</span>
                    <span className="text-xs tabular-nums text-muted-foreground">
                      {task.count}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Section 5: Workflow Collections Closing Band */}
      <section
        className="site-shell pb-16 pt-2 sm:pb-20"
        aria-labelledby="home-workflow-title"
      >
        <div className="overflow-hidden rounded-3xl border border-border bg-emphasis p-6 sm:p-10 lg:p-12">
          <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:items-center [&>*]:min-w-0">
            <div className="min-w-0">
              <p className="text-xs font-medium tracking-[0.08em] text-emphasis-foreground">
                Independent · Free to browse
              </p>
              <h2
                id="home-workflow-title"
                className="mt-3 text-balance text-2xl font-medium tracking-[-0.04em] text-foreground sm:text-[32px]"
              >
                Browse AI tool collections by workflow
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-foreground/80 sm:text-[15px] sm:leading-7">
                AIKnows organizes {toolCount.toLocaleString()} tools by real
                jobs—so you can compare pricing models, explore alternatives,
                and go straight to official websites with no account required.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link href="/tools" className="action-primary">
                  Browse all {toolCount.toLocaleString()} tools
                  <ArrowRight aria-hidden className="h-4 w-4" />
                </Link>
                <Link href="/collections" className="action-secondary">
                  Explore collections
                </Link>
              </div>
            </div>

            <div className="min-w-0 space-y-3">
              {featuredRoutes.map((route) => (
                <Link
                  key={route.slug}
                  href={`/collections#${route.slug}`}
                  className="group flex min-w-0 items-center justify-between gap-4 rounded-2xl border border-border bg-card px-4 py-4 transition-colors hover:border-accent/35 sm:px-5"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold tracking-[-0.015em] text-foreground transition-colors group-hover:text-accent">
                      {route.title}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      {route.short}
                    </p>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-accent">
                    {route.steps.length} steps
                    <ArrowRight
                      aria-hidden
                      className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                    />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
