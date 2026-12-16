import { z } from "zod";
import type { Settings, SettingsUpdate } from "#api/types";

export const SettingsFormSchema = z
  .object({
    isBackupEnabled: z.boolean(),
    backupDirectory: z.string().trim(),
    shouldAutoBackup: z.boolean(),
    shouldBackupWarn: z.boolean(),
    backupCount: z.int().min(1),
    openDictionaryPopupInNewTab: z.boolean(),
    stopAudioOnTermSelection: z.boolean(),
    showStreakOnHome: z.boolean(),
    statsCalculationSampleSize: z.int().min(1).max(500),
    termPopupPromoteParentTranslation: z.boolean(),
    termPopupShowComponents: z.boolean(),
    mecabPath: z.string().trim(),
    japaneseScript: z.enum(["hiragana", "katakana", "alphabet"]),
    useAnkiconnect: z.boolean(),
    ankiconnectUrl: z.url({
      protocol: /^https?$/,
      error: "Enter an http or https url",
    }),
  })
  .refine((s) => !s.isBackupEnabled || s.backupDirectory !== "", {
    path: ["backupDirectory"],
    error: "The backup directory is required while backups are enabled",
  });

export type SettingsForm = z.input<typeof SettingsFormSchema>;

export function settingsToForm(settings: Settings): SettingsForm {
  return {
    isBackupEnabled: settings.isBackupEnabled,
    backupDirectory: settings.backupDirectory ?? "",
    shouldAutoBackup: settings.shouldAutoBackup,
    shouldBackupWarn: settings.shouldBackupWarn,
    backupCount: settings.backupCount,
    openDictionaryPopupInNewTab: settings.openDictionaryPopupInNewTab,
    stopAudioOnTermSelection: settings.stopAudioOnTermSelection,
    showStreakOnHome: settings.showStreakOnHome,
    statsCalculationSampleSize: settings.statsCalculationSampleSize,
    termPopupPromoteParentTranslation:
      settings.termPopupPromoteParentTranslation,
    termPopupShowComponents: settings.termPopupShowComponents,
    mecabPath: settings.mecabPath ?? "",
    japaneseScript: settings.japaneseScript,
    useAnkiconnect: settings.useAnkiconnect,
    ankiconnectUrl: settings.ankiconnectUrl,
  };
}

/** Blank paths are saved as null. */
export function formToSettings(
  form: z.output<typeof SettingsFormSchema>
): SettingsUpdate {
  return {
    ...form,
    backupDirectory: form.backupDirectory || null,
    mecabPath: form.mecabPath || null,
  };
}
