import Link from "next/link";
import { ArrowLeft, Pause } from "lucide-react";
import { pageMetadata, siteUrl } from "@/lib/seo/metadata";
import { contactEmail } from "@/features/submissions/config";

export const metadata = pageMetadata({
  title: "Tool Submissions Paused",
  description:
    "New AI tool submissions and listing update requests are temporarily paused on AIKnows. Existing directory listings remain available to browse.",
  path: "/submit",
  noIndex: true,
});

export default function SubmitPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Tool Submissions Paused",
    description:
      "New AI tool submissions and listing update requests are temporarily paused on AIKnows. Existing directory listings remain available to browse.",
    url: `${siteUrl}/submit`,
  };

  return (
    <div className="mx-auto w-full max-w-[768px] px-5 py-12 sm:px-8 md:py-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <p className="mb-3 text-sm font-medium text-accent">Submit / Paused</p>

      <div className="rounded-2xl border border-border bg-card p-6 sm:p-9">
        <h1 className="text-balance text-4xl font-semibold tracking-[-0.045em] sm:text-5xl">
          Tool submissions are temporarily paused.
        </h1>
        <p className="mt-4 max-w-2xl text-pretty leading-7 text-muted-foreground">
          We are not accepting new tool submissions or directory update requests
          at the moment. All existing listings, categories, and guides remain
          available to browse.
        </p>

        <dl className="mt-8 grid gap-x-8 gap-y-4 text-sm">
          <div>
            <dt className="text-xs font-medium text-muted-foreground">
              Status
            </dt>
            <dd className="mt-1 inline-flex items-center gap-1.5 text-foreground">
              <Pause className="h-3.5 w-3.5 text-accent" />
              Submissions closed for now
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-muted-foreground">
              Directory access
            </dt>
            <dd className="mt-1 text-foreground">
              Existing tools and category guides remain public and searchable.
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-muted-foreground">
              General inquiries
            </dt>
            <dd className="mt-1 text-foreground">
              Reach us at{" "}
              <a
                href={`mailto:${contactEmail}`}
                className="underline underline-offset-4 hover:text-accent"
              >
                {contactEmail}
              </a>
              .
            </dd>
          </div>
        </dl>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/tools" className="action-primary">
            <ArrowLeft className="h-3.5 w-3.5" />
            Browse AI tools
          </Link>
          <Link href="/categories" className="action-secondary">
            Explore categories
          </Link>
        </div>
      </div>
    </div>
  );
}
