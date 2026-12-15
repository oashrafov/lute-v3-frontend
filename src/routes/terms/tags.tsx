import { createFileRoute } from "@tanstack/react-router";
import { TagsPage } from "#pages/TagsPage";
import { query } from "#term/api/queries";

export const Route = createFileRoute("/terms/tags")({
  component: TagsPage,
  loader: async ({ context }) => {
    await context.queryClient.query({ ...query.tags(), staleTime: "static" });
  },
});
