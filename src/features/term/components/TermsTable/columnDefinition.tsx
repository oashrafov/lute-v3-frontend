import { Checkbox } from "@mantine/core";
import { TagsGroup } from "#common/TagsGroup/TagsGroup";
import { LanguageCell } from "#common/LanguageCell/LanguageCell";
import { TermCell } from "./components/TermCell";
import { TranslationCell } from "./components/TranslationCell";
import { StatusCell } from "./components/StatusCell";
import { STATUS_LABEL } from "#resources/constants";
import type { Status } from "#resources/types";
import type { LanguageChoice, TermListItem } from "#api/types";
import { columnHelper, TEXT_FILTER_MODES } from "#resources/table";

const statusLabel = {
  ...STATUS_LABEL,
  6: STATUS_LABEL[99],
  7: STATUS_LABEL[98],
};

const dateFormatter = new Intl.DateTimeFormat(navigator.language, {
  year: "numeric",
  month: "short",
  day: "2-digit",
});

const helper = columnHelper<TermListItem>();

export const columnDefinition = (
  languageChoices: LanguageChoice[],
  tagChoices: string[]
) =>
  helper.columns([
    helper.display({
      id: "select",
      enableHiding: false,
      meta: { width: 1 },
      header: ({ table }) => (
        <Checkbox
          size="sm"
          aria-label="Select all"
          checked={table.getIsAllPageRowsSelected()}
          indeterminate={table.getIsSomePageRowsSelected()}
          onChange={table.getToggleAllPageRowsSelectedHandler()}
        />
      ),
      cell: ({ row }) => (
        <Checkbox
          size="sm"
          aria-label="Select row"
          checked={row.getIsSelected()}
          disabled={!row.getCanSelect()}
          onChange={row.getToggleSelectedHandler()}
        />
      ),
    }),
    helper.accessor("text", {
      header: "TERM",
      meta: { minWidth: 300, filter: "text", filterModes: TEXT_FILTER_MODES },
      cell: ({ row }) => <TermCell term={row.original} />,
    }),
    helper.accessor("parents", {
      header: "PARENT",
      meta: { minWidth: 200, filter: "text", filterModes: TEXT_FILTER_MODES },
      cell: ({ row }) => <TagsGroup tags={row.original.parents} />,
    }),
    helper.accessor("translation", {
      header: "TRANSLATION",
      meta: {
        minWidth: 300,
        width: 400,
        filter: "text",
        filterModes: TEXT_FILTER_MODES,
      },
      cell: ({ row }) => <TranslationCell term={row.original} />,
    }),
    helper.accessor("tags", {
      header: "TAGS",
      meta: { filter: "select", filterOptions: tagChoices },
      cell: ({ row }) => <TagsGroup tags={row.original.tags} />,
    }),
    helper.accessor(
      (row) => (row.status === 98 ? 7 : row.status === 99 ? 6 : row.status),
      {
        id: "status",
        header: "STATUS",
        meta: {
          width: 210,
          filter: "range-slider",
          rangeSliderProps: {
            min: 0,
            max: 7,
            step: 1,
            minRange: 0,
            marks: [0, 1, 2, 3, 4, 5, 6, 7].map((value) => ({ value })),
            label: (value) => statusLabel[value as Status | 6 | 7],
          },
        },
        cell: ({ row, column }) => {
          const statusId = row.original.status;
          return (
            <StatusCell
              statusId={statusId}
              badgeLabel={statusLabel[statusId as Status | 6 | 7]}
              column={column}
            />
          );
        },
      }
    ),
    helper.accessor("languageName", {
      header: "LANGUAGE",
      meta: {
        filter: "select",
        filterOptions: languageChoices.map((lang) => lang.name),
      },
      cell: ({ row, column }) => (
        <LanguageCell language={row.original.languageName} column={column} />
      ),
    }),
    helper.accessor((row) => new Date(row.createdAt), {
      id: "createdAt",
      header: "ADDED ON",
      meta: { filter: "date-range" },
      cell: ({ getValue }) => <span>{dateFormatter.format(getValue())}</span>,
    }),
  ]);
