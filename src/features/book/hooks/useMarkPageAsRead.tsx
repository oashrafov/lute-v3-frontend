import { getRouteApi } from "@tanstack/react-router";
import { mutation } from "../api/mutations";

const route = getRouteApi("/books/$bookId/pages/$pageNum/");

export function useMarkPageAsRead() {
  const { bookId, pageNum } = route.useParams();
  const { mutate } = mutation.useMarkPageRead();

  return function (markRestAsKnown: boolean = false) {
    mutate({
      params: { path: { bookId, pageNum } },
      body: { markRestAsKnown },
    });
  };
}
