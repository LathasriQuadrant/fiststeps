import { createFileRoute } from "@tanstack/react-router";
import { InquiryDetail } from "@/features/costing/workflow";
export const Route = createFileRoute("/inquiries_/$id")({
  head: ({ params }) => ({
    meta: [
      { title: `${params.id} | First Steps Costing` },
      {
        name: "description",
        content: "Review garment tech packs, products, block recommendations and complete costing.",
      },
      { property: "og:title", content: `${params.id} | First Steps Costing` },
      {
        property: "og:description",
        content: "Connected inquiry-to-costing review for First Steps Babywear.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  const { id } = Route.useParams();
  return <InquiryDetail id={id} />;
}
