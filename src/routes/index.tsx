import { createFileRoute } from "@tanstack/react-router";
import { Dashboard } from "@/features/costing/dashboard";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard | First Steps Intelligent Costing" },
      {
        name: "description",
        content: "First Steps Babywear inquiry, costing activity and review dashboard.",
      },
      { property: "og:title", content: "Dashboard | First Steps Intelligent Costing" },
      {
        property: "og:description",
        content: "Customer inquiries, garment costing activity and review status in one workspace.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

// IMPORTANT: Replace this placeholder. See ./README.md for routing conventions.
function Index() {
  return <Dashboard />;
}
