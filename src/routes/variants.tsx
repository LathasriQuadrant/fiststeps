import { createFileRoute } from "@tanstack/react-router";
import { Comparison } from "@/features/costing/pages";
export const Route = createFileRoute("/variants")({
  head: () => ({
    meta: [
      { title: "Style Variants | First Steps" },
      {
        name: "description",
        content: "Compare cloned garment styles while preserving inquiry history.",
      },
      { property: "og:title", content: "Style Variants | First Steps" },
      {
        property: "og:description",
        content: "Compare cloned garment styles while preserving inquiry history.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return <Comparison variants />;
}
