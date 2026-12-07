import { createFileRoute } from "@tanstack/react-router";
import { Workspace } from "@/features/costing/workflow";
export const Route = createFileRoute("/bom")({
  head: () => ({
    meta: [
      { title: "BOM & Operations | First Steps" },
      {
        name: "description",
        content: "BOM & Operations workspace for First Steps Babywear garment inquiries.",
      },
      { property: "og:title", content: "BOM & Operations | First Steps" },
      {
        property: "og:description",
        content: "BOM & Operations workspace for First Steps Babywear garment inquiries.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return <Workspace title="BOM & Operations" tab={3} />;
}
