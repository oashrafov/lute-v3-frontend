import { useMemo } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Button, Group, Stack, Text } from "@mantine/core";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import {
  IconCards,
  IconDatabase,
  IconTorii,
  IconNotes,
  IconSpeakerphone,
} from "@tabler/icons-react";
import { Checkbox } from "#common/Checkbox/Checkbox";
import { TextInput } from "#common/TextInput/TextInput";
import { NumberInput } from "#common/NumberInput/NumberInput";
import { Select } from "#common/Select/Select";
import { FormButtons } from "#common/FormButtons/FormButtons";
import { showFormError } from "#utils/formErrors";
import { MeCabInfo } from "./MeCabInfo";
import { FormFieldset } from "./FormFieldset";
import { query } from "#settings/api/queries";
import { mutation } from "#settings/api/mutations";
import {
  formToSettings,
  settingsToForm,
  SettingsFormSchema,
  type SettingsForm as SettingsFormValues,
} from "#settings/forms/schemas";
import type { z } from "zod";

export function SettingsForm() {
  const { t } = useTranslation("form", { keyPrefix: "settings" });
  const { data: settings } = useSuspenseQuery(query.settings());
  const { data: appInfo } = useSuspenseQuery(query.appInfo());
  const updateSettings = mutation.useUpdateSettings();
  const testMecab = mutation.useTestMecab();
  const values = useMemo(() => settingsToForm(settings), [settings]);
  const form = useForm<
    SettingsFormValues,
    unknown,
    z.output<typeof SettingsFormSchema>
  >({
    values,
    resolver: zodResolver(SettingsFormSchema),
  });
  const { control, watch, handleSubmit, reset, getValues } = form;
  const isBackupEnabled = watch("isBackupEnabled");
  const useAnkiconnect = watch("useAnkiconnect");

  const onSubmit = handleSubmit((data) =>
    updateSettings
      .mutateAsync({ body: formToSettings(data) })
      .catch((error: unknown) => showFormError(error, form))
  );

  function handleTestMecab() {
    const mecabPath = getValues("mecabPath").trim();
    testMecab.mutate({ body: { mecabPath: mecabPath || null } });
  }

  return (
    <form onSubmit={onSubmit}>
      <Stack gap={10}>
        <FormFieldset legend={t("backupLabel")}>
          <Stack gap={5} align="flex-start">
            <Checkbox
              name="isBackupEnabled"
              control={control}
              label={t("backupEnabledLabel")}
            />
            <TextInput
              name="backupDirectory"
              control={control}
              label={t("backupDirLabel")}
              description={appInfo.isDocker ? t("backupDirDocker") : undefined}
              leftSection={<IconDatabase />}
              disabled={!isBackupEnabled || appInfo.isDocker}
              w="100%"
            />
            <Checkbox
              name="shouldAutoBackup"
              control={control}
              label={t("backupAutoLabel")}
              disabled={!isBackupEnabled}
            />
            <Checkbox
              name="shouldBackupWarn"
              control={control}
              label={t("backupWarnLabel")}
              disabled={!isBackupEnabled}
            />
            <NumberInput
              name="backupCount"
              control={control}
              label={t("backupCountLabel")}
              min={1}
              allowDecimal={false}
              disabled={!isBackupEnabled}
            />
          </Stack>
        </FormFieldset>
        <FormFieldset legend={t("behaviourLabel")}>
          <Stack gap={5} align="flex-start">
            <Checkbox
              name="openDictionaryPopupInNewTab"
              control={control}
              label={t("openInNewTabLabel")}
            />
            <Checkbox
              name="stopAudioOnTermSelection"
              control={control}
              label={t("stopAudioLabel")}
            />
            <Checkbox
              name="showStreakOnHome"
              control={control}
              label={t("showStreakOnHomeLabel")}
            />
            {/* <Checkbox
              name="focusActiveSentence"
              control={control}
              label={t("focusActiveSentenceLabel")}
            /> */}
            <NumberInput
              name="statsCalculationSampleSize"
              control={control}
              label={t("statsSampleSizeLabel")}
              leftSection={<IconNotes />}
              min={1}
              max={500}
              allowDecimal={false}
            />
          </Stack>
        </FormFieldset>
        <FormFieldset legend={t("popupsLabel")}>
          <Stack gap={5} align="flex-start">
            <Checkbox
              name="termPopupPromoteParentTranslation"
              control={control}
              label={t("promoteParentLabel")}
            />
            <Checkbox
              name="termPopupShowComponents"
              control={control}
              label={t("showComponentTermsLabel")}
            />
          </Stack>
        </FormFieldset>
        <FormFieldset legend={t("japaneseLabel")}>
          <Stack gap={5}>
            <Group gap={5} align="flex-start" wrap="nowrap">
              <TextInput
                name="mecabPath"
                control={control}
                label={t("mecabPathLabel")}
                leftSection={<IconTorii />}
                rightSection={<MeCabInfo />}
                flex={1}
              />
              <Button
                mt={25}
                onClick={handleTestMecab}
                loading={testMecab.isPending}>
                {t("testMecabConfigLabel")}
              </Button>
            </Group>
            {testMecab.data && (
              <Text size="sm" c={testMecab.data.ok ? "green" : "red"}>
                {testMecab.data.message}
              </Text>
            )}
            <Select
              name="japaneseScript"
              control={control}
              label={t("pronunciationCharsLabel")}
              withCheckIcon={false}
              searchable={false}
              allowDeselect={false}
              leftSection={<IconSpeakerphone />}
              styles={{ root: { alignSelf: "flex-start" } }}
              data={[
                { label: t("katakana"), value: "katakana" },
                { label: t("hiragana"), value: "hiragana" },
                { label: t("romaji"), value: "alphabet" },
              ]}
            />
          </Stack>
        </FormFieldset>
        <FormFieldset legend={t("ankiLabel")}>
          <Stack gap={5} align="flex-start">
            <Checkbox
              name="useAnkiconnect"
              control={control}
              label={t("useAnkiconnectLabel")}
            />
            <TextInput
              name="ankiconnectUrl"
              control={control}
              label={t("ankiconnectUrlLabel")}
              leftSection={<IconCards />}
              disabled={!useAnkiconnect}
              w="100%"
            />
          </Stack>
        </FormFieldset>
      </Stack>

      <FormButtons
        okLoading={updateSettings.isPending}
        discardCallback={() => reset()}
      />
    </form>
  );
}
