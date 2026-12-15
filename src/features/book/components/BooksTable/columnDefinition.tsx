import { useMemo } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ActionIcon, Tooltip } from "@mantine/core";
import { IconPin, IconPinnedOff } from "@tabler/icons-react";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
dayjs.extend(relativeTime);
import { TagsGroup } from "#common/TagsGroup/TagsGroup";
import { LanguageCell } from "#common/LanguageCell/LanguageCell";
import { StatusCell } from "./components/StatusCell/StatusCell";
import { TitleCell } from "./components/TitleCell";
import { ActionsCell } from "./components/ActionsCell";
import { query } from "#settings/api/queries";
import type { BookListItem } from "#api/types";
import {
  columnHelper,
  NUMBER_FILTER_MODES,
  TEXT_FILTER_MODES,
} from "#resources/table";

const helper = columnHelper<BookListItem>();

export function useColumnDefinition(onEdit: (book: BookListItem) => void) {
  const { data: appState } = useSuspenseQuery(query.appState());
  return useMemo(
    () =>
      helper.columns([
        helper.display({
          id: "pin",
          header: "",
          enableHiding: false,
          meta: { width: 1 },
          cell: ({ row }) => {
            const pinned = row.getIsPinned();
            const label = pinned ? "Unpin" : "Pin";
            return (
              <Tooltip label={label}>
                <ActionIcon
                  size="sm"
                  variant="subtle"
                  color="gray"
                  aria-label={label}
                  onClick={() => row.pin(pinned ? false : "top")}>
                  {pinned ? <IconPinnedOff /> : <IconPin />}
                </ActionIcon>
              </Tooltip>
            );
          },
        }),
        helper.accessor("title", {
          header: "TITLE",
          meta: { width: 500, filter: "text", filterModes: TEXT_FILTER_MODES },
          cell: ({ row }) => <TitleCell book={row.original} />,
        }),
        helper.accessor("languageName", {
          header: "LANGUAGE",
          meta: {
            filter: "select",
            filterOptions: appState.languageChoices.map((lang) => lang.name),
          },
          cell: ({ row, column }) => (
            <LanguageCell
              language={row.original.languageName}
              column={column}
            />
          ),
        }),
        helper.accessor("wordCount", {
          header: "WORD COUNT",
          meta: { filter: "text", filterModes: NUMBER_FILTER_MODES },
        }),
        helper.accessor("unknownPercent", {
          id: "status",
          header: "STATUS",
          meta: {
            width: 200,
            filter: "text",
            filterModes: NUMBER_FILTER_MODES,
            filterPlaceholder: "Filter by Unknown %",
          },
          cell: ({ row }) => <StatusCell bookId={row.original.id} />,
        }),
        helper.accessor((row) => row.tags.join(), {
          id: "tags",
          header: "TAGS",
          meta: {
            width: 200,
            filter: "select",
            filterOptions: appState.bookTags,
          },
          cell: ({ row }) => <TagsGroup tags={row.original.tags} />,
        }),
        helper.accessor("lastRead", {
          header: "LAST READ",
          enableColumnFilter: false,
          cell: ({ row }) =>
            row.original.lastRead && (
              <span>{dayjs(row.original.lastRead).fromNow()}</span>
            ),
        }),
        helper.display({
          id: "actions",
          header: "",
          enableHiding: false,
          meta: { width: 1 },
          cell: ({ row }) => (
            <ActionsCell book={row.original} onEdit={onEdit} />
          ),
        }),
      ]),
    [appState, onEdit]
  );
}
