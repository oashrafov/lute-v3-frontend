import { createFileRoute } from "@tanstack/react-router";
import { query } from "#settings/api/queries";
import { SettingsPage } from "#pages/SettingsPage";

export const Route = createFileRoute("/settings/")({
  component: SettingsPage,
  loader: async ({ context }) => {
    await context.queryClient.query({
      ...query.settings(),
      staleTime: "static",
    });
  },
});
