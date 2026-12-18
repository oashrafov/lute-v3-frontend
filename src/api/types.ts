import type { components, paths } from "./schema";

type Schemas = components["schemas"];

// app and settings
export type AppState = Schemas["AppState"];
export type AppInfo = Schemas["AppInfo"];
export type LanguageChoice = Schemas["LanguageChoice"];
export type Settings = Schemas["Settings"];
export type SettingsUpdate = Schemas["SettingsUpdate"];
export type Theme = Schemas["Theme"];
export type Shortcut = Schemas["Shortcut"];
export type ShortcutKeys = Schemas["ShortcutKeys"];
export type Backup = Schemas["Backup"];
export type Stats = Schemas["Stats"];
export type LanguageStats = Schemas["LanguageStats"];

// languages
export type LanguageListItem = Schemas["LanguageListItem"];
export type Language = Schemas["Language"];
export type LanguageSettings = Schemas["LanguageSettings"];
export type Dictionary = Schemas["Dictionary"];
export type LanguageCreate = Schemas["LanguageCreate"];
export type LanguageUpdate = Schemas["LanguageUpdate"];
export type Parser = Schemas["Parser"];

// books
export type BookListItem = Schemas["BookListItem"];
export type Book = Schemas["Book"];
export type BookAudio = Schemas["BookAudio"];
export type BookCreate = Schemas["BookCreate"];
export type BookUpdate = Schemas["BookUpdate"];
export type BookListQuery = NonNullable<
  paths["/books"]["get"]["parameters"]["query"]
>;
export type StatusCount = Schemas["StatusCount"];
export type Page = Schemas["Page"];
export type Paragraph = Page["paragraphs"][number];
export type TextItem = Schemas["TextItem"];
export type WordTextItem = TextItem & { word: Schemas["Word"] };

// terms
export type TermListItem = Schemas["TermListItem"];
export type Term = Schemas["Term"];
export type TermCreate = Schemas["TermCreate"];
export type TermUpdate = Schemas["TermUpdate"];
export type TermListQuery = NonNullable<
  paths["/terms"]["get"]["parameters"]["query"]
>;
export type TermStatus = Term["status"];
/** The statuses a term can be saved with (not 0, unknown). */
export type SavedTermStatus = NonNullable<TermCreate["status"]>;
export type TermPopup = Schemas["TermPopup"];
export type PopupImage = Schemas["PopupImage"];
export type PopupTerm = Schemas["PopupTerm"];
export type References = Schemas["References"];
export type Inflection = Schemas["Inflection"];
export type Reference = Schemas["Reference"];
export type TermMatch = Schemas["TermMatch"];
export type TermTag = Schemas["TermTag"];
export type TermImport = Schemas["TermImport"];
export type TermImportResult = Schemas["TermImportResult"];
export type ImageSearchResult = Schemas["ImageSearchResult"];
export type UserImage = Schemas["UserImage"];

// anki
export type AnkiSpec = Schemas["AnkiSpec"];
export type AnkiSpecCreate = Schemas["AnkiSpecCreate"];
export type AnkiCard = Schemas["AnkiCard"];
