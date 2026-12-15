import { useState } from "react";
import {
  ActionIcon,
  Menu,
  RangeSlider,
  Select,
  type RangeSliderProps,
} from "@mantine/core";
import { DatePickerInput, type DatesRangeValue } from "@mantine/dates";
import { IconCheck, IconFilter } from "@tabler/icons-react";
import type { RowData } from "@tanstack/react-table";
import {
  FILTER_MODE_LABEL,
  type AppColumn,
  type AppTable,
  type FilterMode,
} from "#resources/table";
import { DebouncedTextInput } from "./DebouncedTextInput";
import { columnLabel } from "./columnLabel";

interface FilterModeMenu {
  modes: readonly FilterMode[];
  mode: FilterMode;
  onChange: (mode: FilterMode) => void;
}

function FilterModeMenu({ modes, mode, onChange }: FilterModeMenu) {
  return (
    <Menu shadow="md" position="bottom-start">
      <Menu.Target>
        <ActionIcon
          size="sm"
          variant="subtle"
          color="gray"
          aria-label="Change filter mode">
          <IconFilter size={14} />
        </ActionIcon>
      </Menu.Target>
      <Menu.Dropdown>
        {modes.map((m) => (
          <Menu.Item
            key={m}
            value={m}
            onClick={() => onChange(m)}
            rightSection={m === mode && <IconCheck size={14} />}>
            {FILTER_MODE_LABEL[m]}
          </Menu.Item>
        ))}
      </Menu.Dropdown>
    </Menu>
  );
}

interface RangeFilter {
  value: [number, number] | undefined;
  onChange: (value: [number, number]) => void;
  sliderProps?: Partial<RangeSliderProps>;
}

/** A range slider that sets its filter once dragging ends. */
function RangeFilter({ value, onChange, sliderProps }: RangeFilter) {
  const min = sliderProps?.min ?? 0;
  const max = sliderProps?.max ?? 100;
  const current = value ?? [min, max];
  const [dragged, setDragged] = useState<[number, number] | null>(null);

  return (
    <RangeSlider
      size="sm"
      mt={6}
      mb={18}
      {...sliderProps}
      value={dragged ?? current}
      onChange={setDragged}
      onChangeEnd={(v) => {
        setDragged(null);
        onChange(v);
      }}
    />
  );
}

interface ColumnFilter<TData extends RowData> {
  column: AppColumn<TData>;
  table: AppTable<TData>;
}

/** The filter input under a column's header, as its meta describes. */
export function ColumnFilter<TData extends RowData>({
  column,
  table,
}: ColumnFilter<TData>) {
  const meta = column.columnDef.meta ?? {};
  const placeholder =
    meta.filterPlaceholder ?? `Filter by ${columnLabel(column)}`;
  const value = column.getFilterValue();

  switch (meta.filter) {
    case "select":
      return (
        <Select
          size="xs"
          placeholder={placeholder}
          data={meta.filterOptions ?? []}
          value={typeof value === "string" ? value : null}
          onChange={(v) => column.setFilterValue(v ?? undefined)}
          searchable
          clearable
        />
      );
    case "range-slider":
      return (
        <RangeFilter
          value={value as [number, number] | undefined}
          onChange={(v) => column.setFilterValue(v)}
          sliderProps={meta.rangeSliderProps}
        />
      );
    case "date-range":
      return (
        <DatePickerInput
          type="range"
          size="xs"
          miw={100}
          placeholder={placeholder}
          clearable
          value={(value as DatesRangeValue | undefined) ?? [null, null]}
          onChange={(v) => column.setFilterValue(v[0] || v[1] ? v : undefined)}
        />
      );
    case "text": {
      const modes = meta.filterModes;
      const { filterModes, onFilterModeChange } = table.options.meta ?? {};
      const mode = filterModes?.[column.id];
      return (
        <DebouncedTextInput
          size="xs"
          placeholder={placeholder}
          value={value === undefined ? "" : String(value)}
          onChange={(v) => column.setFilterValue(v || undefined)}
          leftSection={
            modes &&
            mode &&
            onFilterModeChange && (
              <FilterModeMenu
                modes={modes}
                mode={mode}
                onChange={(m) => onFilterModeChange(column.id, m)}
              />
            )
          }
          description={mode && FILTER_MODE_LABEL[mode]}
          inputWrapperOrder={["input", "description"]}
        />
      );
    }
    default:
      return null;
  }
}
