import { createFileRoute } from "@tanstack/react-router";
import { Comparison } from "@/features/costing/pages";
export const Route = createFileRoute("/comparison")({
  head: () => ({
    meta: [
      { title: "Cost Comparison | First Steps" },
      { name: "description", content: "Compare detailed garment costs across assigned customers." },
      { property: "og:title", content: "Cost Comparison | First Steps" },
      {
        property: "og:description",
        content: "Compare detailed garment costs across assigned customers.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return <Comparison />;
}
