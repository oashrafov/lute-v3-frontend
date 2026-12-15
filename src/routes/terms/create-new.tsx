import { createFileRoute } from "@tanstack/react-router";
import { query as termQuery } from "#term/api/queries";
import { NewTermPage } from "#pages/NewTermPage";

export const Route = createFileRoute("/terms/create-new")({
  component: NewTermPage,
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
