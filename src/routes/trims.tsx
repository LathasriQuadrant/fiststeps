import { createFileRoute } from "@tanstack/react-router";
import { Workspace } from "@/features/costing/workflow";
export const Route = createFileRoute("/trims")({
  head: () => ({
    meta: [
      { title: "Trims & Accessories | First Steps" },
      {
        name: "description",
        content: "Trims & Accessories workspace for First Steps Babywear garment inquiries.",
      },
      { property: "og:title", content: "Trims & Accessories | First Steps" },
      {
        property: "og:description",
        content: "Trims & Accessories workspace for First Steps Babywear garment inquiries.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return <Workspace title="Trims & Accessories" tab={6} />;
}
