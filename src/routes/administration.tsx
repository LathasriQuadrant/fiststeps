import { createFileRoute } from "@tanstack/react-router";
import { Administration } from "@/features/costing/pages";
export const Route = createFileRoute("/administration")({
  head: () => ({
    meta: [
      { title: "Administration | First Steps" },
      {
        name: "description",
        content: "Manage demo users, customer access and garment costing master rates.",
      },
      { property: "og:title", content: "Administration | First Steps" },
      {
        property: "og:description",
        content: "Manage demo users, customer access and garment costing master rates.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return <Administration />;
}
