import { z } from "zod";
import type { LanguageCreate } from "#api/types";

function hasActive(usedFor: "terms" | "sentences") {
  return (dicts: { usedFor: string; isActive: boolean }[]) =>
    dicts.some((d) => d.usedFor === usedFor && d.isActive);
}

const DictionarySchema = z.object({
  id: z.int().nullable(),
  usedFor: z.enum(["terms", "sentences"]),
  type: z.enum(["embedded", "popup"]),
  url: z.string().trim().nonempty("Enter the dictionary's URL"),
  isActive: z.boolean(),
  hostname: z.string().nullable(),
  label: z.string().nullable(),
});

export const LanguageFormSchema = z.object({
  name: z.string().trim().nonempty("Enter the language's name"),
  showPronunciation: z.boolean(),
  textDirection: z.enum(["ltr", "rtl"]),
  parserType: z.string(),
  characterSubstitutions: z.string(),
  splitSentencesAt: z.string(),
  splitSentencesExceptions: z.string(),
  wordCharacters: z.string(),
  dictionaries: z
    .array(DictionarySchema)
    .refine(hasActive("terms"), "Add an active dictionary for terms")
    .refine(hasActive("sentences"), "Add an active dictionary for sentences"),
});

export type LanguageForm = z.input<typeof LanguageFormSchema>;
export type DictionaryForm = z.input<typeof DictionarySchema>;

/** The api's language fields: a dictionary's hostname and label are read-only. */
export function formToLanguage(
  form: z.output<typeof LanguageFormSchema>
): LanguageCreate {
  return {
    ...form,
    dictionaries: form.dictionaries.map(
      ({ hostname: _hostname, label: _label, ...dict }) => dict
    ),
  };
}
