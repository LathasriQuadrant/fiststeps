import { createFileRoute } from "@tanstack/react-router";
import { BlockMaster } from "@/features/costing/pages";
export const Route = createFileRoute("/blocks")({
  head: () => ({
    meta: [
      { title: "Block Master | First Steps" },
      {
        name: "description",
        content: "Explore garment construction blocks and standard BOM templates.",
      },
      { property: "og:title", content: "Block Master | First Steps" },
      {
        property: "og:description",
        content: "Explore garment construction blocks and standard BOM templates.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return <BlockMaster />;
}
