import { createFileRoute } from "@tanstack/react-router";
import { query } from "#anki/api/queries";
import { query as settingsQuery } from "#settings/api/queries";
import { AnkiExportsPage } from "#pages/AnkiExportsPage";

export const Route = createFileRoute("/settings/anki")({
  component: AnkiExportsPage,
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.query({ ...query.specs(), staleTime: "static" }),
      context.queryClient.query({
        ...settingsQuery.settings(),
        staleTime: "static",
      }),
    ]);
  },
});
