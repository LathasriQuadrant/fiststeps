import { createFileRoute } from "@tanstack/react-router";
import { Reports } from "@/features/costing/pages";
export const Route = createFileRoute("/reports")({
  head: () => ({
    meta: [
      { title: "Reports | First Steps" },
      { name: "description", content: "Review First Steps inquiry and garment costing reports." },
      { property: "og:title", content: "Reports | First Steps" },
      {
        property: "og:description",
        content: "Review First Steps inquiry and garment costing reports.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return <Reports />;
}
