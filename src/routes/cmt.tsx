import { createFileRoute } from "@tanstack/react-router";
import { Workspace } from "@/features/costing/workflow";
export const Route = createFileRoute("/cmt")({
  head: () => ({
    meta: [
      { title: "CMT Costing | First Steps" },
      {
        name: "description",
        content: "CMT Costing workspace for First Steps Babywear garment inquiries.",
      },
      { property: "og:title", content: "CMT Costing | First Steps" },
      {
        property: "og:description",
        content: "CMT Costing workspace for First Steps Babywear garment inquiries.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return <Workspace title="CMT Costing" tab={5} />;
}
