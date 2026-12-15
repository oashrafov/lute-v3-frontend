import { useEffect, useState } from "react";
import { getRouteApi } from "@tanstack/react-router";
import { notifications } from "@mantine/notifications";
import { Player } from "./Player/Player";
import { MediaNotFoundOverlay } from "./Player/components/MediaNotFoundOverlay/MediaNotFoundOverlay";
import { usePlayerContext } from "./Player/hooks/usePlayerContext";
import { errorMessage } from "#resources/notifications";
import { apiUrl } from "#api/client";

const route = getRouteApi("/books/$bookId/pages/$pageNum/");

/** The player streams the audio straight from the api (range requests). */
export function PlayerSection() {
  const { bookId } = route.useParams();
  const { player } = usePlayerContext();
  const source = apiUrl("/books/{bookId}/audio", { path: { bookId } });
  const [failedSource, setFailedSource] = useState<string | null>(null);

  useEffect(() => {
    function handleError() {
      setFailedSource(source);
      notifications.show(errorMessage("Can't load the book's audio file."));
    }
    player.addEventListener("error", handleError);
    return () => player.removeEventListener("error", handleError);
  }, [player, source]);

  const isError = failedSource === source;

  return (
    <>
      {isError && <MediaNotFoundOverlay />}
      <Player source={isError ? undefined : source} />
    </>
  );
}
