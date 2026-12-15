import { createFileRoute } from "@tanstack/react-router";
import { query as termQuery } from "#term/api/queries";
import { TermsPage } from "#pages/TermsPage";

export const Route = createFileRoute("/terms/")({
  component: TermsPage,
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.query({
        ...termQuery.tagSuggestions(),
        staleTime: "static",
      }),
      context.queryClient.query({ ...termQuery.tags(), staleTime: "static" }),
    ]);
  },
});
