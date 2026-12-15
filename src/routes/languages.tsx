import { createFileRoute } from "@tanstack/react-router";
import { query as langQuery } from "#language/api/queries";
import { LanguagesPage } from "#pages/LanguagesPage/LanguagesPage";

export const Route = createFileRoute("/languages")({
  component: LanguagesPage,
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
});
