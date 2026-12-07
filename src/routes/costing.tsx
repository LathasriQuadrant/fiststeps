import { createFileRoute } from "@tanstack/react-router";
import { Workspace } from "@/features/costing/workflow";
export const Route = createFileRoute("/costing")({
  head: () => ({
    meta: [
      { title: "Complete Costing | First Steps" },
      {
        name: "description",
        content: "Complete Costing workspace for First Steps Babywear garment inquiries.",
      },
      { property: "og:title", content: "Complete Costing | First Steps" },
      {
        property: "og:description",
        content: "Complete Costing workspace for First Steps Babywear garment inquiries.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return <Workspace title="Complete Costing" tab={7} />;
}
