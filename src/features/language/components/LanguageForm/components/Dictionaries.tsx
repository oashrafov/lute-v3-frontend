import { useFieldArray, useFormState, type Control } from "react-hook-form";
import { Fieldset, Group, Text } from "@mantine/core";
import { useTranslation } from "react-i18next";
import { DictionaryBars } from "./DictionaryBars";
import { AddDictionaryButton } from "./AddDictionaryButton";
import type { DictionaryForm, LanguageForm } from "#language/forms/schemas";

const emptyDictionary: DictionaryForm = {
  id: null,
  usedFor: "terms",
  type: "embedded",
  url: "",
  isActive: false,
  hostname: null,
  label: null,
};

interface Dictionaries {
  control: Control<LanguageForm>;
}

export function Dictionaries({ control }: Dictionaries) {
  const { t } = useTranslation("form", { keyPrefix: "language" });
  const { fields, append, remove } = useFieldArray({
    control,
    name: "dictionaries",
  });
  const { errors } = useFormState({ control, name: "dictionaries" });
  // From the schema's rules for the whole list, or the api.
  const error =
    errors.dictionaries?.message ?? errors.dictionaries?.root?.message;
  function handleAddDictionary() {
    append(emptyDictionary);
  }

  return (
    <Fieldset
      variant="filled"
      legend={t("dictionariesLabel")}
      styles={{ legend: { fontWeight: 500 } }}>
      <Group justify="flex-start" align="flex-start" gap={4} wrap="nowrap">
        <AddDictionaryButton onClick={handleAddDictionary} />
        <DictionaryBars
          dictionaries={fields}
          onRemove={(index: number) => remove(index)}
        />
      </Group>
      {error && (
        <Text c="red" size="sm" mt={5} role="alert">
          {error}
        </Text>
      )}
    </Fieldset>
  );
}
