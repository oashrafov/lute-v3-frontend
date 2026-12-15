import { createFileRoute, notFound } from "@tanstack/react-router";
import { isApiError } from "#api/errors";
import { EditTermPage } from "#pages/EditTermPage";
import { query as langQuery } from "#language/api/queries";
import { query as termQuery } from "#term/api/queries";

export const Route = createFileRoute("/terms/$termId")({
  params: {
    parse: (params) => ({ termId: Number(params.termId) }),
  },
  beforeLoad: async ({ context, params }) => {
    try {
      // Not static: the form reads the term once, when it mounts, so a cached
      // term must be refetched when it's stale (e.g. it was edited elsewhere).
      const termData = await context.queryClient.query(
        termQuery.detail(params.termId)
      );
      return {
        textDirection: context.textDirectionMap[termData.languageId],
        termData,
      };
    } catch (error) {
      // Anything but a missing term reaches the route's error component.
      throw isApiError(error, 404) ? notFound() : error;
    }
  },
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.query({
        ...langQuery.detail(context.termData.languageId),
        staleTime: "static",
      }),
      context.queryClient.query({
        ...termQuery.tagSuggestions(),
        staleTime: "static",
      }),
    ]);
  },
  component: EditTermPage,
});
