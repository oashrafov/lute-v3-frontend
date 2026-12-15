import { useEffect, useRef } from "react";
import { getRouteApi } from "@tanstack/react-router";
import { resetCursor } from "#helpers/interactions-desktop";
import { useActiveTermContext } from "#term/hooks/useActiveTermContext";

const route = getRouteApi("/books/$bookId/pages/$pageNum/");

/**
 * The reader stays mounted from page to page, so clear the active term and the
 * cursor when the page changes: they point at the previous page's words.
 */
export function useResetOnPageChange() {
  const { bookId, pageNum } = route.useParams();
  const { clearActiveTerm } = useActiveTermContext();
  const page = `${bookId}/${pageNum}`;
  const lastPage = useRef(page);

  useEffect(() => {
    if (lastPage.current === page) return;
    lastPage.current = page;
    resetCursor();
    clearActiveTerm();
  }, [page, clearActiveTerm]);
}
