import {
  createFileRoute,
  stripSearchParams,
  type SearchSchemaInput,
} from "@tanstack/react-router";
import { query as langQuery } from "#language/api/queries";
import { CreateBookPage } from "#pages/CreateBookPage/CreateBookPage";

interface Search {
  step: number;
  langForm?: boolean;
}

const defaultSearch = {
  step: 0,
  langForm: false,
};

export const Route = createFileRoute("/create-book")({
  component: CreateBookPage,
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.query({
        ...langQuery.defaults(),
        staleTime: "static",
      }),
      context.queryClient.query({
        ...langQuery.parsers(),
        staleTime: "static",
      }),
    ]);
  },
  validateSearch: (
    search: Record<string, unknown> & SearchSchemaInput
  ): Search => ({
    langForm: Boolean(search.langForm ?? defaultSearch.langForm),
    step: Number(search.step ?? defaultSearch.step),
  }),
  search: {
    middlewares: [stripSearchParams(defaultSearch)],
  },
});
