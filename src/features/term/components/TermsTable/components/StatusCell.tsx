import type { ReactElement } from "react";
import { Badge } from "@mantine/core";
import { IconCheck, IconMinus } from "@tabler/icons-react";
import type { RowData } from "@tanstack/react-table";
import type { AppColumn } from "#resources/table";
import { DEFAULT_STATUS_FILTER } from "../termListQuery";

interface StatusCell {
  statusId: number;
  /** The status column, which a click filters to this status. */
  column: Pick<AppColumn<RowData>, "setFilterValue">;
  badgeLabel: string;
}

const statusObj: Record<number, { id: number; icon: ReactElement }> = {
  98: {
    id: 7,
    icon: <IconMinus size={16} />,
  },
  99: {
    id: 6,
    icon: <IconCheck size={16} />,
  },
};

export function StatusCell({ statusId, badgeLabel, column }: StatusCell) {
  const id = statusObj[statusId]?.id ?? statusId;
  const label = statusObj[statusId]?.icon ?? String(statusId);

  function handleSetFilter() {
    column.setFilterValue((current: unknown) => {
      const [min, max] = Array.isArray(current) ? current : [];
      return min === id && max === id ? DEFAULT_STATUS_FILTER : [id, id];
    });
  }

  return (
    <Badge
      fw={600}
      fullWidth
      size="md"
      onClick={handleSetFilter}
      leftSection={label}
      style={{ cursor: "pointer" }}
      c={`var(--lute-text-color-status${statusId})`}
      bg={`var(--lute-color-highlight-status${statusId}`}>
      {badgeLabel}
    </Badge>
  );
}
