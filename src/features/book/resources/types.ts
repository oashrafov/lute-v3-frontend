export type Shelf = "active" | "archived" | "all";

/** Sentence bookmarks, by page. The api doesn't store them yet. */
export type Bookmarks = {
  page: number;
  sentences: { id: number; description: string }[];
}[];
