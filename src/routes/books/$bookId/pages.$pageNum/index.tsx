import {
  createFileRoute,
  notFound,
  redirect,
  stripSearchParams,
  type SearchSchemaInput,
} from "@tanstack/react-router";
import type { View } from "#resources/types";
import { BookPage } from "#pages/BookPage";
import { isApiError } from "#api/errors";
import { query as bookQuery } from "#book/api/queries";
import { query as settingsQuery } from "#settings/api/queries";
import { query as langQuery } from "#language/api/queries";
import { query as termQuery } from "#term/api/queries";

type TermIds = number[];

interface Search {
  view: View;
  termIds: number[];
  sentenceId: number;
}

const defaultSearch = {
  view: "default" as View,
  termIds: [],
  sentenceId: -1,
};

export const Route = createFileRoute("/books/$bookId/pages/$pageNum/")({
  params: {
    parse: (params) => ({ pageNum: Number(params.pageNum) }),
  },
  validateSearch: (
    search: Record<string, unknown> & SearchSchemaInput
  ): Search => ({
    view: (search.view as View) ?? defaultSearch.view,
    termIds: (search.termIds as TermIds) ?? defaultSearch.termIds,
    sentenceId: Number(search.sentenceId ?? defaultSearch.sentenceId),
  }),
  search: {
    middlewares: [stripSearchParams(defaultSearch)],
  },
  loaderDeps: ({ search: { textDir } }) => ({ textDir }),
  beforeLoad: async ({ context, params }) => {
    try {
      const bookData = await context.queryClient.query({
        ...bookQuery.detail(params.bookId),
        staleTime: "static",
      });
      return {
        langId: bookData.languageId,
        textDirection: bookData.textDirection,
      };
    } catch (error) {
      // Anything but a missing book reaches the route's error component.
      throw isApiError(error, 404) ? notFound() : error;
    }
  },
  loader: async ({ context, params, deps: { textDir } }) => {
    const bookData = await context.queryClient.query({
      ...bookQuery.detail(params.bookId),
      staleTime: "static",
    });

    if (params.pageNum > bookData.pageCount) {
      throw redirect({
        params: { bookId: params.bookId, pageNum: bookData.pageCount },
        search: true,
      });
    }

    if (textDir === undefined) {
      throw redirect({
        search: (prev) => ({
          ...prev,
          textDir: bookData.textDirection,
        }),
      });
    }

    await Promise.all([
      context.queryClient.query({
        ...bookQuery.page(params.bookId, params.pageNum),
        staleTime: "static",
      }),
      context.queryClient.query({
        ...settingsQuery.settings(),
        staleTime: "static",
      }),
      context.queryClient.query({
        ...settingsQuery.shortcuts(),
        staleTime: "static",
      }),
      context.queryClient.query({
        ...termQuery.tagSuggestions(),
        staleTime: "static",
      }),
      context.queryClient.query({
        ...langQuery.detail(bookData.languageId),
        staleTime: "static",
      }),
    ]);
  },
  component: BookPage,
});
