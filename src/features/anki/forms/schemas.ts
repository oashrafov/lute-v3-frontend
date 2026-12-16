import { z } from "zod";
import type { AnkiSpec, AnkiSpecCreate } from "#api/types";

const MappingRowSchema = z.object({
  field: z.string().trim().nonempty("Choose a note field"),
  value: z.string(),
});

export const AnkiSpecFormSchema = z.object({
  name: z.string().trim().nonempty("Enter a name"),
  deckName: z.string().trim().nonempty("Choose a deck"),
  noteType: z.string().trim().nonempty("Choose a note type"),
  fieldMapping: z
    .array(MappingRowSchema)
    .min(1, "Map at least one note field")
    .refine(
      (rows) => new Set(rows.map((r) => r.field)).size === rows.length,
      "Map each note field once"
    ),
  criteria: z.string().trim(),
  active: z.boolean(),
});

export type AnkiSpecForm = z.input<typeof AnkiSpecFormSchema>;

export const emptySpec: AnkiSpecForm = {
  name: "",
  deckName: "",
  noteType: "",
  fieldMapping: [],
  criteria: "",
  active: true,
};

export function specToForm(spec: AnkiSpec): AnkiSpecForm {
  return {
    name: spec.name,
    deckName: spec.deckName,
    noteType: spec.noteType,
    fieldMapping: Object.entries(spec.fieldMapping).map(([field, value]) => ({
      field,
      value,
    })),
    criteria: spec.criteria,
    active: spec.active,
  };
}

export function formToSpec(
  form: z.output<typeof AnkiSpecFormSchema>
): AnkiSpecCreate {
  return {
    ...form,
    fieldMapping: Object.fromEntries(
      form.fieldMapping.map(({ field, value }) => [field, value])
    ),
  };
}
