import { ActionIcon, Group, Stack, Tooltip } from "@mantine/core";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { IconCsv, IconQuestionMark } from "@tabler/icons-react";
import { FormButtons } from "#common/FormButtons/FormButtons";
import { Checkbox } from "#common/Checkbox/Checkbox";
import { FileInput } from "#common/FileInput/FileInput";
import { mutation } from "#term/api/mutations";
import {
  TermImportFormSchema,
  termImportFormDefaults,
  type TermImportForm as TermImportFormValues,
} from "#term/forms/schemas";
import { showFormError } from "#utils/formErrors";

interface TermImportFormProps {
  onImported: () => void;
}

export function TermImportForm({ onImported }: TermImportFormProps) {
  const importTerms = mutation.useImportTerms();
  const form = useForm<TermImportFormValues>({
    defaultValues: termImportFormDefaults,
    resolver: zodResolver(TermImportFormSchema),
  });
  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = form;

  async function handleImport({ file, ...flags }: TermImportFormValues) {
    if (!file) return;
    try {
      await importTerms.mutateAsync({ file, ...flags });
      onImported();
    } catch (error) {
      showFormError(error, form);
    }
  }

  return (
    <form onSubmit={handleSubmit(handleImport)}>
      <Stack gap={5}>
        <Checkbox
          name="createTerms"
          control={control}
          label="Create new terms"
        />
        <Checkbox
          name="newAsUnknown"
          control={control}
          label="Set new terms to Unknown"
        />
        <Checkbox
          name="updateTerms"
          control={control}
          label="Update existing terms"
        />
        <FileInput
          name="file"
          control={control}
          label="CSV file"
          placeholder="Choose a file"
          accept="text/csv,.csv"
          leftSection={<IconCsv />}
          clearable
        />
      </Stack>

      <Group justify="space-between" align="center" wrap="nowrap" mt="xs">
        <Tooltip label='Go to help page for "Bulk Import"'>
          <ActionIcon
            component="a"
            href="https://luteorg.github.io/lute-manual/usage/terms/bulk-term-import.html"
            target="_blank"
            variant="light"
            radius="xl"
            aria-label="Help on importing terms">
            <IconQuestionMark />
          </ActionIcon>
        </Tooltip>
        <FormButtons
          okLabel="Import"
          okLoading={isSubmitting}
          discardLabel=""
          mt={0}
        />
      </Group>
    </form>
  );
}
