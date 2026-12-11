import { createFileRoute, Navigate } from "@tanstack/react-router";
import { Login } from "@/features/costing/login";
import { useDemo } from "@/features/costing/store";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sign in | First Steps Intelligent Costing" },
      {
        name: "description",
        content: "Sign in to the First Steps Babywear garment inquiry and costing workspace.",
      },
      { property: "og:title", content: "Sign in | First Steps Intelligent Costing" },
      {
        property: "og:description",
        content: "Sign in to the First Steps Babywear garment inquiry and costing workspace.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const { signedIn } = useDemo();
  // Already signed in? The workspace starts at the inquiry list.
  if (signedIn) return <Navigate to="/inquiries" replace />;
  return <Login />;
}
