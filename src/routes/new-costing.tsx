import { createFileRoute } from "@tanstack/react-router";
import { NewInquiry } from "@/features/costing/new-inquiry";
export const Route = createFileRoute("/new-costing")({
  head: () => ({
    meta: [
      { title: "New Costing | First Steps" },
      { name: "description", content: "Create a customer inquiry and upload garment tech packs." },
      { property: "og:title", content: "New Costing | First Steps" },
      {
        property: "og:description",
        content: "Create a customer inquiry and upload garment tech packs.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  return <NewInquiry />;
}
