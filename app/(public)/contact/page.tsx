import { pageMetadata, siteUrl } from "@/lib/seo/metadata";
import { ArrowUpRight, Mail } from "lucide-react";
import { contactEmail } from "@/features/submissions/config";

export const metadata = pageMetadata({
  title: "Contact the AIKnows Directory Team",
  description:
    "Contact the AIKnows team for general questions, feedback, or partnership inquiries. Existing directory listings remain open and free to browse.",
  path: "/contact",
});

export default function ContactPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: "Contact AIKnows",
    description:
      "Contact AIKnows for general directory questions. New tool submissions are currently paused.",
    url: `${siteUrl}/contact`,
    email: contactEmail,
  };

  return (
    <div className="mx-auto w-full max-w-[768px] px-5 py-12 sm:px-8 md:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <header className="mb-10">
        <p className="text-sm font-medium text-accent">
          Contact / get in touch
        </p>
        <h1 className="mt-3 text-balance text-4xl font-semibold tracking-[-0.045em] sm:text-5xl">
          Help us keep AIKnows useful.
        </h1>
        <p className="mt-3 text-pretty leading-7 text-muted-foreground">
          Have a general question about AIKnows? Reach out by email. Please note
          that new tool submissions and directory update requests are currently
          paused.
        </p>
      </header>

      <section className="space-y-12">
        <article className="rounded-2xl border border-border bg-card p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent/8 text-accent">
              <Mail className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">Email</p>
              <a
                href={`mailto:${contactEmail}`}
                className="text-lg font-medium text-foreground transition-colors [overflow-wrap:anywhere] hover:text-accent sm:text-xl"
              >
                {contactEmail}
              </a>
            </div>
          </div>
          <a
            href={`mailto:${contactEmail}?subject=${encodeURIComponent("aiknows.tools — ")}`}
            className="action-primary mt-6"
          >
            Open mail composer
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </article>

        <article>
          <p className="text-sm font-medium text-accent">When to write</p>
          <h2 className="mt-3 text-2xl font-semibold tracking-[-0.025em]">
            What to keep in mind.
          </h2>
          <dl className="mt-4 divide-y divide-border border-y border-border">
            {[
              {
                label: "Tool submissions",
                detail:
                  "New tool submissions and listing review requests are temporarily paused. We are not processing new entries at the moment.",
              },
              {
                label: "General inquiries",
                detail:
                  "Include the relevant page URL and a short explanation for general questions about the directory.",
              },
              {
                label: "Press or partnership",
                detail:
                  "Describe your proposal, the intended audience and what you would like to discuss.",
              },
            ].map((row) => (
              <div
                key={row.label}
                className="grid gap-2 py-4 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-6"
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
        </article>
      </section>
    </div>
  );
}
