import { ActionIcon, Group } from "@mantine/core";
import { IconEdit, IconTrash } from "@tabler/icons-react";
import type { TermTag } from "#api/types";
import {
  columnHelper,
  TEXT_FILTER_MODES,
  type FilterMode,
} from "#resources/table";

const helper = columnHelper<TermTag>();

/** The client filter function of each text filter mode. */
const FILTER_FN = {
  contains: "includesString",
  startsWith: "startsWith",
  endsWith: "endsWith",
} as const;

type TextFilterMode = keyof typeof FILTER_FN;

function filterFn(mode: FilterMode | undefined) {
  return FILTER_FN[(mode ?? "contains") as TextFilterMode];
}

interface TagActions {
  onEdit: (tag: TermTag) => void;
  onDelete: (tag: TermTag) => void;
}

export const columnDefinition = (
  filterModes: Record<string, FilterMode>,
  { onEdit, onDelete }: TagActions
) =>
  helper.columns([
    helper.accessor("text", {
      header: "TAG",
      filterFn: filterFn(filterModes.text),
      meta: { filter: "text", filterModes: TEXT_FILTER_MODES },
    }),
    helper.accessor("comment", {
      header: "COMMENT",
      filterFn: filterFn(filterModes.comment),
      meta: { filter: "text", filterModes: TEXT_FILTER_MODES },
    }),
    helper.accessor("termCount", {
      header: "TERM COUNT",
      filterFn: "weakEquals",
      meta: { filter: "text" },
    }),
    helper.display({
      id: "actions",
      header: "",
      enableHiding: false,
      meta: { width: 1 },
      cell: ({ row: { original: tag } }) => (
        <Group gap={4} wrap="nowrap">
          <ActionIcon
            size="sm"
            variant="subtle"
            aria-label={`Edit ${tag.text}`}
            onClick={() => onEdit(tag)}>
            <IconEdit />
          </ActionIcon>
          <ActionIcon
            size="sm"
            variant="subtle"
            color="red"
            aria-label={`Delete ${tag.text}`}
            onClick={() => onDelete(tag)}>
            <IconTrash />
          </ActionIcon>
        </Group>
      ),
    }),
  ]);
