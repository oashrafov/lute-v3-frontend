import {
  useFieldArray,
  useFormState,
  useWatch,
  type Control,
} from "react-hook-form";
import { ActionIcon, Button, Group, Stack, Text } from "@mantine/core";
import { IconPlus, IconTrash } from "@tabler/icons-react";
import { Select } from "#common/Select/Select";
import { TextInput } from "#common/TextInput/TextInput";
import type { AnkiCollection } from "../../api/ankiConnect";
import type { AnkiSpecForm } from "../../forms/schemas";
import { options } from "./options";

interface FieldMapping {
  control: Control<AnkiSpecForm>;
  collection: AnkiCollection;
}

/** Rows of a note field and the value Lute puts in it. */
export function FieldMapping({ control, collection }: FieldMapping) {
  const { fields, append, remove } = useFieldArray({
    control,
    name: "fieldMapping",
  });
  const noteType = useWatch({ control, name: "noteType" });
  const { errors } = useFormState({ control, name: "fieldMapping" });
  const error =
    errors.fieldMapping?.message ?? errors.fieldMapping?.root?.message;
  const noteFields = collection.noteTypes[noteType] ?? [];

  return (
    <Stack gap={4}>
      <Text size="sm" fw={500}>
        Note fields
      </Text>
      <Text size="xs" c="dimmed">
        The value of each field, e.g. {"{ term }"}, {"{ translation }"},{" "}
        {"{ sentence }"} or {"{ image }"}.
      </Text>
      {fields.map((row, index) => (
        <Group key={row.id} gap={4} wrap="nowrap" align="flex-start">
          <Select
            name={`fieldMapping.${index}.field`}
            control={control}
            aria-label="Note field"
            placeholder="Field"
            searchable
            allowDeselect={false}
            w="35%"
            data={options(noteFields, row.field)}
          />
          <TextInput
            name={`fieldMapping.${index}.value`}
            control={control}
            aria-label={`Value of the note field ${row.field}`}
            placeholder="{ term }"
            flex={1}
          />
          <ActionIcon
            variant="subtle"
            color="red"
            mt={4}
            aria-label="Remove the field"
            onClick={() => remove(index)}>
            <IconTrash size={16} />
          </ActionIcon>
        </Group>
      ))}
      <Button
        variant="subtle"
        size="xs"
        leftSection={<IconPlus size={14} />}
        style={{ alignSelf: "flex-start" }}
        onClick={() => append({ field: "", value: "" })}>
        Add a field
      </Button>
      {error && (
        <Text c="red" size="sm" role="alert">
          {error}
        </Text>
      )}
    </Stack>
  );
}
