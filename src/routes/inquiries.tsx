import { createFileRoute } from "@tanstack/react-router";
import { Inquiries } from "@/features/costing/pages";
export const Route = createFileRoute("/inquiries")({
  validateSearch: (search: Record<string, unknown>): { q?: string } =>
    typeof search["q"] === "string" ? { q: search["q"] } : {},
  head: () => ({
    meta: [
      { title: "Inquiries | First Steps" },
      {
        name: "description",
        content: "Manage First Steps garment inquiries and customer costing.",
      },
      { property: "og:title", content: "Inquiries | First Steps" },
      {
        property: "og:description",
        content: "Manage First Steps garment inquiries and customer costing.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Page,
});
function Page() {
  const { q } = Route.useSearch();
  return <Inquiries query={q ?? ""} />;
}
