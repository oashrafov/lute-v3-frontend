import { useEffect } from "react";
import { getRouteApi } from "@tanstack/react-router";
import { mutation } from "#book/api/mutations";

const route = getRouteApi("/books/$bookId/pages/$pageNum/");

/**
 * Open the page once it is shown: the server saves its new words, and the
 * response replaces the cached page. True once the open has succeeded.
 */
export function useProcessPage() {
  const { bookId, pageNum } = route.useParams();
  const { mutate, isSuccess, variables } = mutation.useOpenPage();

  useEffect(() => {
    mutate({ params: { path: { bookId, pageNum } } });
  }, [bookId, pageNum, mutate]);

  const path = variables?.params.path;
  return isSuccess && path?.bookId === bookId && path.pageNum === pageNum;
}
