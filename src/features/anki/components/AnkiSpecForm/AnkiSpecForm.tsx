import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Anchor, Group, Stack, Text } from "@mantine/core";
import type { z } from "zod";
import { Checkbox } from "#common/Checkbox/Checkbox";
import { FormButtons } from "#common/FormButtons/FormButtons";
import { Select } from "#common/Select/Select";
import { Textarea } from "#common/Textarea/Textarea";
import { TextInput } from "#common/TextInput/TextInput";
import { showFormError } from "#utils/formErrors";
import type { AnkiSpec } from "#api/types";
import type { AnkiCollection } from "../../api/ankiConnect";
import { mutation } from "../../api/mutations";
import {
  AnkiSpecFormSchema,
  emptySpec,
  formToSpec,
  specToForm,
  type AnkiSpecForm as AnkiSpecFormValues,
} from "../../forms/schemas";
import { FieldMapping } from "./FieldMapping";
import { options } from "./options";

const MANUAL_URL =
  "https://luteorg.github.io/lute-manual/usage/ankiexport/defining-exports.html";

interface AnkiSpecForm {
  /** The spec to edit, or none for a new one. */
  spec?: AnkiSpec;
  collection: AnkiCollection;
  onSaved: () => void;
  onCancel: () => void;
}

export function AnkiSpecForm({
  spec,
  collection,
  onSaved,
  onCancel,
}: AnkiSpecForm) {
  const createSpec = mutation.useCreateSpec();
  const updateSpec = mutation.useUpdateSpec();
  const form = useForm<
    AnkiSpecFormValues,
    unknown,
    z.output<typeof AnkiSpecFormSchema>
  >({
    defaultValues: spec ? specToForm(spec) : emptySpec,
    resolver: zodResolver(AnkiSpecFormSchema),
  });
  const { control, handleSubmit, getValues, setValue } = form;
  const deckName = useWatch({ control, name: "deckName" });
  const noteType = useWatch({ control, name: "noteType" });

  const onSubmit = handleSubmit(async (data) => {
    const body = formToSpec(data);
    try {
      if (spec) {
        await updateSpec.mutateAsync({
          params: { path: { specId: spec.id } },
          body,
        });
      } else {
        await createSpec.mutateAsync({ body });
      }
      onSaved();
    } catch (error) {
      showFormError(error, form);
    }
  });

  /** A new note type gets a row for each of its fields, if there are none. */
  function handleNoteTypeChange(noteType: string | null) {
    const fields = noteType ? collection.noteTypes[noteType] : undefined;
    if (fields && getValues("fieldMapping").length === 0) {
      setValue(
        "fieldMapping",
        fields.map((field) => ({ field, value: "" }))
      );
    }
  }

  return (
    <form onSubmit={onSubmit}>
      <Stack gap="xs">
        <TextInput name="name" control={control} label="Name" />
        <Group grow align="flex-start">
          <Select
            name="deckName"
            control={control}
            label="Deck"
            searchable
            allowDeselect={false}
            data={options(collection.deckNames, deckName)}
          />
          <Select
            name="noteType"
            control={control}
            label="Note type"
            searchable
            allowDeselect={false}
            data={options(Object.keys(collection.noteTypes), noteType)}
            onChange={handleNoteTypeChange}
          />
        </Group>
        <FieldMapping control={control} collection={collection} />
        <Textarea
          name="criteria"
          control={control}
          label="Criteria"
          description={
            'Which terms get a note, e.g. status<=3 and tags:["noun"]. Blank for all terms.'
          }
          placeholder="Leave blank to export every term"
          autosize
          minRows={2}
        />
        <Checkbox name="active" control={control} label="Active" />
        <Text size="xs" c="dimmed">
          For the values and criteria you can use, see{" "}
          <Anchor href={MANUAL_URL} target="_blank" size="xs">
            the user manual
          </Anchor>
          .
        </Text>
      </Stack>
      <FormButtons
        okLoading={createSpec.isPending || updateSpec.isPending}
        discardCallback={onCancel}
      />
    </form>
  );
}
