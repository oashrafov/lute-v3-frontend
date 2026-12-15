import { useEffect, useState } from "react";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import {
  Group,
  InputLabel,
  Pagination,
  Select,
  SimpleGrid,
} from "@mantine/core";
import { IconChevronLeftPipe, IconChevronRightPipe } from "@tabler/icons-react";
import { BooksGridTopToolbar } from "./components/BooksGridTopToolbar";
import { BookCards } from "./components/BookCards";
import { TABLE_PAGE_SIZE } from "#resources/constants";
import { useMediaQuery } from "#hooks/useMediaQuery";
import { query } from "#book/api/queries";
import { query as settingsQuery } from "#settings/api/queries";
import type { Shelf } from "#book/resources/types";

export type SortField = "title" | "lastRead" | "wordCount" | "unknownPercent";

const PAGINATION = {
  pageIndex: 0,
  pageSize: TABLE_PAGE_SIZE,
};

export function BooksGrid() {
  const media = useMediaQuery();

  const [shelf, setShelf] = useState<Shelf>("active");
  const [activePage, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(PAGINATION.pageSize);
  const [activeLang, setActiveLang] = useState("");
  const [globalFilter, setGlobalFilter] = useState("");
  const [sorting, setSorting] = useState<SortField | "">("");
  const [sortingDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const { data: appState } = useSuspenseQuery(settingsQuery.appState());

  const { data } = useQuery(
    query.list({
      shelf,
      page: activePage,
      pageSize,
      q: globalFilter || undefined,
      languageId: appState.languageChoices.find(
        (lang) => lang.name === activeLang
      )?.id,
      sort: sorting ? [`${sorting}:${sortingDirection}`] : undefined,
    })
  );

  // The archived shelves are disabled once nothing is archived.
  useEffect(() => {
    if (data?.archivedCount === 0) setShelf("active");
  }, [data?.archivedCount]);

  if (!data) return;

  return (
    <>
      <BooksGridTopToolbar
        activeLang={activeLang}
        setActiveLang={setActiveLang}
        shelf={shelf}
        onSetShelf={setShelf}
        sorting={sorting}
        onSetSorting={setSorting}
        sortingDirection={sortingDirection}
        onSetSortDirection={setSortDirection}
        globalFilter={globalFilter}
        onSetGlobalFilter={setGlobalFilter}
        hasArchived={data.archivedCount > 0}
      />

      <SimpleGrid cols={{ base: 1, xs: 2 }} mt={20}>
        <BookCards books={data.data} />
      </SimpleGrid>

      <Group justify="space-between" mt={20} style={{ rowGap: "10px" }}>
        <Group gap={10}>
          <InputLabel>Show:</InputLabel>
          <Select
            value={String(pageSize)}
            onChange={(v) => setPageSize(Number(v))}
            data={["5", "10", "15", "20", "25"]}
            allowDeselect={false}
            w={100}
          />
        </Group>
        <Pagination
          firstIcon={IconChevronLeftPipe}
          lastIcon={IconChevronRightPipe}
          withEdges={true}
          withPages={media !== "mobile"}
          styles={{
            root: { display: "flex", justifyContent: "flex-end" },
            control: { width: "36px", height: "36px" },
          }}
          total={Math.ceil(data.filteredCount / pageSize)}
          value={activePage}
          onChange={setPage}
        />
      </Group>
    </>
  );
}
