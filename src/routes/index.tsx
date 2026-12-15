import { createFileRoute } from "@tanstack/react-router";
import { query } from "#settings/api/queries";
import { HomePage } from "#pages/HomePage";

export const Route = createFileRoute("/")({
  component: HomePage,
  loader: async ({ context }) => {
    await context.queryClient.query({
      ...query.settings(),
      staleTime: "static",
    });
  },
});
