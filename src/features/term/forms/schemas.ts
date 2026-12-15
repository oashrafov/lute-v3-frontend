import { z } from "zod";
import type {
  SavedTermStatus,
  Term,
  TermCreate,
  TermStatus,
  TermUpdate,
} from "#api/types";

const SavedStatusSchema = z.literal([
  1, 2, 3, 4, 5, 98, 99,
]) satisfies z.ZodType<SavedTermStatus>;

export const TermFormSchema = z.object({
  text: z.string().trim().min(1, "The term can't be empty"),
  parents: z.array(z.string()),
  translation: z.string(),
  pronunciation: z.string(),
  status: SavedStatusSchema,
  /** Follow the status of the (single) parent. */
  syncStatus: z.boolean(),
  tags: z.array(z.string()),
  /** Not saved: the api has no term notes. */
  notes: z.string(),
});

export type TermForm = z.output<typeof TermFormSchema>;

/** Unknown (0) terms are shown, and saved, as new (1). */
export function toSavedStatus(status: TermStatus): SavedTermStatus {
  return status === 0 ? 1 : status;
}

export function termFormDefaults(term?: Term): TermForm {
  if (!term) {
    return {
      text: "",
      parents: [],
      translation: "",
      pronunciation: "",
      status: 1,
      syncStatus: false,
      tags: [],
      notes: "",
    };
  }
  return {
    text: term.text,
    parents: term.parents,
    translation: term.translation,
    pronunciation: term.pronunciation,
    status: toSavedStatus(term.status),
    syncStatus: term.syncStatus,
    tags: term.tags,
    notes: "",
  };
}

export function toTermCreate(
  { notes, ...fields }: TermForm,
  languageId: number
) {
  return { ...fields, languageId } satisfies TermCreate;
}

/** Only the case of the text can change once the term exists. */
export function toTermUpdate({ notes, ...fields }: TermForm) {
  return fields satisfies TermUpdate;
}
