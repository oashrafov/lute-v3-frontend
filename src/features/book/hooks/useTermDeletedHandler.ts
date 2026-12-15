import { getRouteApi } from "@tanstack/react-router";
import { mutation } from "#book/api/mutations";
import { useActiveTermContext } from "#term/hooks/useActiveTermContext";

const route = getRouteApi("/books/$bookId/pages/$pageNum/");

/**
 * What the reader does after a term is deleted: close the term form and
 * refetch the page with POST /books/{bookId}/pages/{pageNum}/open. The open
 * saves the deleted term's words as new unknown terms, so they get term ids
 * again; a GET of the page would return them without one.
 */
export function useTermDeletedHandler() {
  const { bookId, pageNum } = route.useParams();
  const { clearActiveTerm } = useActiveTermContext();
  const { mutate: openPage } = mutation.useOpenPage();

  return () => {
    clearActiveTerm();
    openPage({ params: { path: { bookId, pageNum } } });
  };
}
