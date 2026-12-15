import { z } from "zod";
import type { BookCreate, BookListItem, BookUpdate } from "#api/types";

const AUDIO_MIME_TYPES = [
  "audio/mpeg",
  "audio/mp4",
  "audio/wav",
  "audio/ogg",
  "audio/opus",
  "audio/aac",
  "audio/flac",
  "audio/webm",
];

const TEXT_FILE_MIME_TYPES = [
  "application/pdf",
  "text/plain",
  "application/epub+zip",
  "application/x-subrip",
  "text/vtt",
];

const TitleSchema = z
  .string()
  .min(1, "Title must be at least 1 character long")
  .max(255, "Title cannot be longer than 255 characters");

const SourceSchema = z.string().max(1000);

const AudioFileSchema = z
  .file()
  .mime(
    AUDIO_MIME_TYPES,
    "Valid file formats are: mp3, m4a, wav, ogg, opus, aac, flac, webm"
  )
  .nullable();

export const CreateBookFormSchema = z.object({
  languageId: z
    .int()
    .positive("A language must be selected")
    .nullable()
    .transform((val, ctx) => {
      if (val === null) {
        ctx.addIssue({
          code: "custom",
          message: "A language must be selected",
        });
        return z.NEVER;
      }
      return val;
    }),
  title: TitleSchema,
  text: z.string().min(1, "Text content must be at least 1 character long"),
  importUrl: z.url().or(z.literal("")),
  textFile: z
    .file()
    .mime(
      TEXT_FILE_MIME_TYPES,
      "Valid file formats are: txt, epub, pdf, srt, vtt"
    )
    .nullable(),
  source: SourceSchema,
  tags: z.array(z.string()),
  audioFile: AudioFileSchema,
  wordsPerPage: z
    .int()
    .min(1, "There has to be at least 1 word per page")
    .max(1500, "Can't add more than 1500 words per page"),
  splitBy: z.enum(["paragraphs", "sentences"]),
});

export type CreateBookForm = z.output<typeof CreateBookFormSchema>;

export const createBookFormDefaults: z.input<typeof CreateBookFormSchema> = {
  languageId: null,
  title: "",
  text: "",
  importUrl: "",
  textFile: null,
  source: "",
  tags: [],
  audioFile: null,
  wordsPerPage: 250,
  splitBy: "paragraphs",
};

export function toBookCreate(form: CreateBookForm) {
  return {
    languageId: form.languageId,
    title: form.title,
    text: form.text,
    sourceUri: form.source || undefined,
    tags: form.tags,
    audioFile: form.audioFile ?? undefined,
    wordsPerPage: form.wordsPerPage,
    splitBy: form.splitBy,
  } satisfies BookCreate;
}

export const EditBookFormSchema = z.object({
  title: TitleSchema,
  source: SourceSchema,
  tags: z.array(z.string()),
  /** A new audio file to replace the current one. */
  audioFile: AudioFileSchema,
});

export type EditBookForm = z.output<typeof EditBookFormSchema>;

export function editBookFormDefaults(book: BookListItem): EditBookForm {
  return {
    title: book.title,
    source: book.sourceUri ?? "",
    tags: book.tags,
    audioFile: null,
  };
}

export function toBookUpdate(form: EditBookForm) {
  return {
    title: form.title,
    sourceUri: form.source || null,
    tags: form.tags,
  } satisfies BookUpdate;
}
