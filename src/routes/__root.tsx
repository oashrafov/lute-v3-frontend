import {
  createRootRouteWithContext,
  Outlet,
  redirect,
  stripSearchParams,
  useParams,
} from "@tanstack/react-router";
import type { QueryClient } from "@tanstack/react-query";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { Layout } from "../components/Layout/Layout";
import { ShortcutsCheatSheet } from "#components/ShortcutsCheatSheet/ShortcutsCheatSheet";
import { query as settingsQuery } from "#settings/api/queries";
import { query as langQuery } from "#language/api/queries";
import type { TextDirection } from "#resources/types";

interface RouteContext {
  queryClient: QueryClient;
}

interface Search {
  langId?: number;
  langName?: string;
  textDir?: TextDirection;
}

const defaultSearch: Search = {
  langId: undefined,
  langName: undefined,
  textDir: undefined,
};

export const Route = createRootRouteWithContext<RouteContext>()({
  validateSearch: (search: Record<string, unknown>): Search => ({
    langId:
      search.langId !== undefined
        ? Number(search.langId)
        : defaultSearch.langId,
    textDir:
      search.textDir !== undefined
        ? (search.textDir as TextDirection)
        : defaultSearch.textDir,
    langName:
      search.langName !== undefined
        ? String(search.langName)
        : defaultSearch.langName,
  }),
  search: {
    middlewares: [stripSearchParams(defaultSearch)],
  },
  beforeLoad: async ({ context }) => {
    const languages = await context.queryClient.query({
      ...langQuery.list(),
      staleTime: "static",
    });
    return {
      textDirectionMap: Object.fromEntries(
        languages.map((language) => [language.id, language.textDirection])
      ),
    };
  },
  loader: async ({ context }) => {
    // Components read these with useSuspenseQuery; the loader only makes sure
    // they are cached before the first render.
    const [appState] = await Promise.all([
      context.queryClient.query({
        ...settingsQuery.appState(),
        staleTime: "static",
      }),
      context.queryClient.query({
        ...settingsQuery.appInfo(),
        staleTime: "static",
      }),
      context.queryClient.query({
        ...langQuery.presets(),
        staleTime: "static",
      }),
      context.queryClient.query({ ...langQuery.list(), staleTime: "static" }),
      // The app hotkeys, in the provider above the router.
      context.queryClient.query({
        ...settingsQuery.shortcuts(),
        staleTime: "static",
      }),
    ]);

    if (!appState.hasBooks && appState.hasLanguages) {
      throw redirect({ to: "/create-book" });
    }
  },
  component: RouteComponent,
});

function RouteComponent() {
  const { bookId } = useParams({ strict: false });
  return (
    <>
      {bookId !== undefined ? <Outlet /> : <Layout />}
      <ShortcutsCheatSheet />
      <ReactQueryDevtools />
      <TanStackRouterDevtools />
    </>
  );
}
