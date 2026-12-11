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
  validateSearch: (search: Record<string, unknown>): { tab?: string } =>
    typeof search["tab"] === "string" ? { tab: search["tab"] } : {},
  component: Page,
});
function Page() {
  const { id } = Route.useParams();
  const { tab } = Route.useSearch();
  return <InquiryDetail id={id} initialTab={tab === "products" ? 1 : 0} />;
}
