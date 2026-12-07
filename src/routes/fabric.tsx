import { createFileRoute } from "@tanstack/react-router";
import { Workspace } from "@/features/costing/workflow";
export const Route = createFileRoute("/fabric")({
  head: () => ({
    meta: [
      { title: "Fabric Costing | First Steps" },
      {
        name: "description",
        content: "Fabric Costing workspace for First Steps Babywear garment inquiries.",
      },
      { property: "og:title", content: "Fabric Costing | First Steps" },
      {
        property: "og:description",
        content: "Fabric Costing workspace for First Steps Babywear garment inquiries.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return <Workspace title="Fabric Costing" tab={4} />;
}
