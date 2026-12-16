import { siteUrl } from "@/lib/site";
import { pageMetadata } from "@/lib/seo/metadata";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { cn } from "@/lib/utils";

export const metadata = pageMetadata({
  title: "Free Directory Access & Listing Details",
  description:
    "Browsing AIKnows is completely free. See what each AI tool listing includes and check current status for new tool submissions and reviews.",
  path: "/pricing",
});

const PLANS = [
  {
    code: "free",
    name: "Directory listing",
    price: "$0",
    cadence: "submissions paused",
    description:
      "Each directory listing includes the product description, official website, category, and related tools. New submissions are temporarily paused.",
    features: [
      "Product description and official website",
      "Category and task information",
      "Pricing details where available",
      "Related tools to explore",
    ],
    cta: { label: "Browse AI tools", href: "/tools" },
    accent: false,
  },
  {
    code: "verified",
    name: "Editorial review",
    price: "—",
    cadence: "currently paused",
    description:
      "Editorial reviews and listing update requests are temporarily paused while the directory is on hold.",
    features: [
      "Official product sources",
      "Category and description review",
      "Corrections reviewed before publication",
      "Verification status where recorded",
    ],
    cta: { label: "Get in touch", href: "/contact" },
    accent: true,
  },
] as const;

export default function PricingPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Directory Listing Information",
    description:
      "Browsing AIKnows is free. Learn what a directory listing includes. New tool submissions and review requests are currently paused.",
    url: `${siteUrl}/pricing`,
  };
  return (
    <div className="mx-auto w-full max-w-[1200px] px-5 py-12 sm:px-8 md:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <header className="mb-10 max-w-3xl">
        <p className="text-sm font-medium text-accent">Listings & status</p>
        <h1 className="mt-3 text-balance text-4xl font-semibold tracking-[-0.045em] sm:text-5xl">
          Free to browse. Submissions paused.
        </h1>
        <p className="mt-3 max-w-2xl text-pretty leading-7 text-muted-foreground">
          Browsing AIKnows is free and all existing tool listings remain public.
          New tool submissions and editorial review requests are temporarily
          paused.
        </p>
      </header>

      <section className="grid gap-6 md:grid-cols-2">
        {PLANS.map((plan) => (
          <article
            key={plan.code}
            className={cn(
              "flex flex-col rounded-2xl border bg-card p-7 transition-colors sm:p-8",
              plan.accent
                ? "border-accent/40"
                : "border-border hover:border-foreground/25",
            )}
          >
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-sm font-medium text-accent">
                {plan.code}
              </span>
              <span className="text-sm font-medium text-accent">
                {plan.cadence}
              </span>
            </div>
            <h2 className="mt-3 text-2xl font-semibold tracking-[-0.025em]">
              {plan.name}
            </h2>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-4xl font-semibold tracking-[-0.04em] text-foreground">
                {plan.price}
              </span>
            </div>
            <p className="mt-4 text-sm leading-6 text-muted-foreground">
              {plan.description}
            </p>
            <ul className="mt-6 space-y-2 border-t border-border pt-5 text-sm">
              {plan.features.map((feature) => (
                <li key={feature} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                  <span className="text-foreground/85">{feature}</span>
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-7">
              <Link
                href={plan.cta.href}
                className={cn(
                  plan.accent ? "action-primary" : "action-secondary",
                  "w-full",
                )}
              >
                {plan.cta.label}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </article>
        ))}
      </section>

      <section className="mt-10 border-t border-border pt-8">
        <dl className="divide-y divide-border border-y border-border">
          {[
            {
              label: "Tool pricing",
              detail:
                "Listed products have their own plans and access rules. Check the official product website for current prices and limits.",
            },
            {
              label: "Submissions & reviews",
              detail:
                "New tool submissions and editorial review requests are temporarily paused while the directory is on hold.",
            },
            {
              label: "Updates",
              detail:
                "Guides show a check date and supporting sources where available. Check each product's official website for the latest details.",
            },
          ].map((row) => (
            <div
              key={row.label}
              className="grid gap-2 py-4 sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-6"
            >
              <dt className="text-sm font-medium text-muted-foreground">
                {row.label}
              </dt>
              <dd className="text-sm leading-6 text-foreground/85">
                {row.detail}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
