import { useEffect } from "react";
import { getRouteApi } from "@tanstack/react-router";
import { noop, useQueryClient } from "@tanstack/react-query";
import { useBookQuery } from "./useBookQuery";
import { query } from "../api/queries";

const route = getRouteApi("/books/$bookId/pages/$pageNum/");

export function usePrefetchPages() {
  const queryClient = useQueryClient();
  const { data: book } = useBookQuery();
  const { bookId, pageNum } = route.useParams();

  useEffect(() => {
    const neighbours = [pageNum + 1, pageNum - 1].filter(
      (page) => page >= 1 && page <= book.pageCount
    );

    for (const page of neighbours) {
      void queryClient.query(query.page(bookId, page)).catch(noop);
    }
  }, [book.pageCount, bookId, pageNum, queryClient]);
}
