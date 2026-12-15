import { z } from "zod";

const DictionarySchema = z.object({
  id: z.int().nullable(),
  usedFor: z.enum(["terms", "sentences"]),
  type: z.enum(["embedded", "popup"]),
  url: z.string(),
  isActive: z.boolean(),
  hostname: z.string().nullable(),
  label: z.string().nullable(),
});

export const LanguageFormSchema = z.object({
  name: z.string().nonempty(),
  showPronunciation: z.boolean(),
  textDirection: z.enum(["ltr", "rtl"]),
  parserType: z.string(),
  characterSubstitutions: z.string(),
  splitSentencesAt: z.string(),
  splitSentencesExceptions: z.string(),
  wordCharacters: z.string(),
  dictionaries: z.array(DictionarySchema),
});

export type LanguageForm = z.input<typeof LanguageFormSchema>;
export type DictionaryForm = z.input<typeof DictionarySchema>;
