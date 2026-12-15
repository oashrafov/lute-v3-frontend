import { useQuery } from "@tanstack/react-query";
import { query } from "../api/queries";
import { useActiveTermContext } from "./useActiveTermContext";

/**
 * The active term: a word's term by id, or a selection by its text, which is a
 * new term (id null) if it isn't saved yet.
 */
export function useTermQuery() {
  const { activeTerm } = useActiveTermContext();
  const termId = activeTerm?.type === "single" ? activeTerm.data : undefined;
  const selection = activeTerm?.type === "multi" ? activeTerm : undefined;

  const byId = useQuery({
    ...query.detail(termId ?? 0),
    enabled: termId !== undefined,
  });
  const byText = useQuery({
    ...query.lookup(selection?.langId ?? 0, selection?.data ?? ""),
    enabled: selection !== undefined,
  });

  return selection ? byText : byId;
}
