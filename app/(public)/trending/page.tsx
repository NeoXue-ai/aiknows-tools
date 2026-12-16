import { permanentRedirect } from "next/navigation";
import { pageMetadata } from "@/lib/seo/metadata";

export const dynamic = "force-static";

export const metadata = pageMetadata({
  title: "Browse All AI Tools",
  path: "/tools",
  noIndex: true,
});

export default function TrendingPage() {
  permanentRedirect("/tools");
}
