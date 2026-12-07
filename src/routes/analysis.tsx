import { createFileRoute } from "@tanstack/react-router";
import { Workspace } from "@/features/costing/workflow";
export const Route = createFileRoute("/analysis")({
  head: () => ({
    meta: [
      { title: "Tech Pack Analysis | First Steps" },
      {
        name: "description",
        content: "Tech Pack Analysis workspace for First Steps Babywear garment inquiries.",
      },
      { property: "og:title", content: "Tech Pack Analysis | First Steps" },
      {
        property: "og:description",
        content: "Tech Pack Analysis workspace for First Steps Babywear garment inquiries.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return <Workspace title="Tech Pack Analysis" tab={0} />;
}
