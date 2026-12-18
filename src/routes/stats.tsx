import { createFileRoute } from "@tanstack/react-router";
import { query } from "#settings/api/queries";
import { StatisticsPage } from "#pages/StatisticsPage";

export const Route = createFileRoute("/stats")({
  component: StatisticsPage,
  loader: async ({ context }) => {
    await context.queryClient.query({
      ...query.stats(),
      staleTime: "static",
    });
  },
});
