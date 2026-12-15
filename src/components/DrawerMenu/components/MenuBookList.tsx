import { useQuery } from "@tanstack/react-query";
import { Box, ScrollArea, TextInput } from "@mantine/core";
import { IconSearch } from "@tabler/icons-react";
import { useBookContext } from "#book/hooks/useBookContext";
import { query } from "#book/api/queries";
import { BookLinkButton } from "./BookLinkButton";

export function MenuBookList() {
  const { drawer } = useBookContext();
  const { data } = useQuery(query.list({ shelf: "active" }));

  return (
    <>
      <Box p={16}>
        <TextInput
          placeholder="Search"
          leftSection={<IconSearch />}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
        />
      </Box>
      <ScrollArea flex={1} px={16} pb={16} type="never">
        <ul style={{ listStyle: "none" }}>
          {data?.data.map((book) => (
            <li key={book.id}>
              <BookLinkButton
                onClick={drawer.close}
                bookId={book.id}
                pageNum={book.currentPage}
                tooltip={book.title}
                isBookCompleted={book.completed}>
                {book.title}
              </BookLinkButton>
            </li>
          ))}
        </ul>
      </ScrollArea>
    </>
  );
}
