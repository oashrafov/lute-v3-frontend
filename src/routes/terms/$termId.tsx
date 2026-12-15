import { createFileRoute, notFound } from "@tanstack/react-router";
import { isApiError } from "#api/errors";
import { EditTermPage } from "#pages/EditTermPage";
import { query as langQuery } from "#language/api/queries";
import { query as termQuery } from "#term/api/queries";

export const Route = createFileRoute("/terms/$termId")({
  component: EditTermPage,
  params: {
    parse: (params) => ({ termId: Number(params.termId) }),
  },
  beforeLoad: async ({ context, params }) => {
    try {
      // fetchQuery, not ensureQueryData: the form reads the term once, when
      // it mounts, and ensureQueryData would return cached data even when
      // it's out of date (e.g. the term was edited elsewhere since).
      // fetchQuery refetches it.
      const termData = await context.queryClient.fetchQuery(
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
    return await Promise.all([
      context.queryClient.ensureQueryData(
        langQuery.detail(context.termData.languageId)
      ),
      context.queryClient.ensureQueryData(termQuery.tagSuggestions()),
    ]);
  },
});
