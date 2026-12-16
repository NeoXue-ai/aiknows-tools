// Version-controlled taxonomy routes. Each route derives a reproducible
// record selection from the public catalog and links to a shareable
// /tools query. They do not make recommendations; they organize recorded
// taxonomy into useful entry points.

import type { PrimaryCategory } from "@/features/catalog/taxonomy";

export const TAG_SETS = [
  "automation",
  "ai",
  "open-source",
  "api",
  "real-time",
  "mobile",
  "startup",
  "design",
] as const;

export type TagSet = (typeof TAG_SETS)[number];

export type RouteStep = {
  index: number;
  title: string;
  description: string;
  filters: {
    category?: PrimaryCategory;
    tags?: TagSet[];
  };
  /** Pre-built, shareable /tools URL. */
  href: string;
};

export type Route = {
  slug: string;
  title: string;
  short: string;
  steps: RouteStep[];
};

export const ROUTES: Route[] = [
  {
    slug: "research-a-market",
    title: "Research a market",
    short: "Cited AI search, synthesis, and market-intelligence workflows.",
    steps: [
      {
        index: 1,
        title: "Map the field",
        description:
          "Start with research and synthesis tools to gather primary sources, papers, and competitive context.",
        filters: { category: "research-data" },
        href: "/categories/research-data",
      },
      {
        index: 2,
        title: "Compare analytics and alternatives",
        description:
          "Review pricing models, recorded details, and similar alternatives on each listing before shortlisting.",
        filters: { category: "business-analytics" },
        href: "/categories/business-analytics",
      },
    ],
  },
  {
    slug: "build-a-first-version",
    title: "Build a first version",
    short: "AI code editors, app builders, APIs, and automated QA testing.",
    steps: [
      {
        index: 1,
        title: "Pick a coding workflow",
        description:
          "Browse AI code editors, app builders, and developer APIs to accelerate prototyping and implementation.",
        filters: { category: "code-development" },
        href: "/categories/code-development",
      },
      {
        index: 2,
        title: "Compare developer tools",
        description:
          "Check supported platforms, pricing models, and alternatives inside the Developer Tools buying guide.",
        filters: { category: "code-development" },
        href: "/categories/developer-tools",
      },
      {
        index: 3,
        title: "Automate repeatable tasks",
        description:
          "Connect your build with workflow automation and daily productivity tools before launch.",
        filters: { category: "productivity" },
        href: "/categories/productivity",
      },
    ],
  },
  {
    slug: "explain-the-product",
    title: "Explain the product",
    short: "Drafting, product positioning, SEO research, and launch copy.",
    steps: [
      {
        index: 1,
        title: "Draft product copy",
        description:
          "Explore writing and content assistants to structure landing pages, docs, and onboarding guides.",
        filters: { category: "writing-content" },
        href: "/categories/writing-content",
      },
      {
        index: 2,
        title: "Refine search and messaging",
        description:
          "Compare SEO and marketing tools for keyword research, campaign analytics, and copy optimization.",
        filters: { category: "seo-marketing" },
        href: "/categories/seo-marketing",
      },
      {
        index: 3,
        title: "Compare alternatives side by side",
        description:
          "Open any tool page to compare recorded pricing models, guides, and official websites.",
        filters: {},
        href: "/tools",
      },
    ],
  },
  {
    slug: "shape-the-interface",
    title: "Shape the interface",
    short: "UI wireframing, visual assets, video demos, and photo editing.",
    steps: [
      {
        index: 1,
        title: "Generate and polish visuals",
        description:
          "Explore image generation, graphic design, photo editing, and video demo tools in one category.",
        filters: { category: "image-video" },
        href: "/categories/image-video",
      },
      {
        index: 2,
        title: "Explore graphic and UI design",
        description:
          "Compare wireframing, layout, and brand-asset tools in the AI Graphic Design guide.",
        filters: { category: "image-video" },
        href: "/categories/ai-graphic-design",
      },
      {
        index: 3,
        title: "Streamline creative handoffs",
        description:
          "Pair design tools with notes, planning, and collaboration workflows in Productivity.",
        filters: { category: "productivity" },
        href: "/categories/productivity",
      },
    ],
  },
  {
    slug: "plan-distribution",
    title: "Plan distribution",
    short: "SEO research, media monitoring, social scheduling, and sales.",
    steps: [
      {
        index: 1,
        title: "Audit channels and keywords",
        description:
          "Browse SEO, link management, social monitoring, and campaign marketing tools.",
        filters: { category: "seo-marketing" },
        href: "/categories/seo-marketing",
      },
      {
        index: 2,
        title: "Connect outreach and CRM",
        description:
          "Explore sales prospecting, email, and customer-support tools to convert early interest.",
        filters: { category: "ecommerce-sales" },
        href: "/categories/ecommerce-sales",
      },
      {
        index: 3,
        title: "Review full directory",
        description:
          "Filter all listed tools by category or keyword to fill remaining gaps in your launch stack.",
        filters: {},
        href: "/search",
      },
    ],
  },
];

export function findRouteBySlug(slug: string): Route | undefined {
  return ROUTES.find((r) => r.slug === slug);
}

export const ROUTE_VERSION = "2026-09-04";
