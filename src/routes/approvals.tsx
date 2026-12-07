import { createFileRoute } from "@tanstack/react-router";
import { Approvals } from "@/features/costing/pages";
export const Route = createFileRoute("/approvals")({
  head: () => ({
    meta: [
      { title: "Approval Queue | First Steps" },
      {
        name: "description",
        content: "Review and approve First Steps garment costing submissions.",
      },
      { property: "og:title", content: "Approval Queue | First Steps" },
      {
        property: "og:description",
        content: "Review and approve First Steps garment costing submissions.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return <Approvals />;
}
