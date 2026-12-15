import { BookCard } from "./BookCard";
import type { BookListItem } from "#api/types";

export function BookCards({ books }: { books: BookListItem[] }) {
  return books.map((book) => <BookCard key={book.id} book={book} />);
}
