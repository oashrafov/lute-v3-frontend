import { Button, Group } from "@mantine/core";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { isApiError } from "#api/errors";
import type { TermTag } from "#api/types";
import { TextInput } from "#common/TextInput/TextInput";
import { Textarea } from "#common/Textarea/Textarea";
import { mutation } from "#term/api/mutations";
import {
  TagFormSchema,
  tagFormDefaults,
  type TagForm as TagFormValues,
} from "#term/forms/schemas";
import { showFormError } from "#utils/formErrors";

interface TagFormProps {
  tag?: TermTag;
  onSaved: () => void;
}

export function TagForm({ tag, onSaved }: TagFormProps) {
  const createTag = mutation.useCreateTag();
  const updateTag = mutation.useUpdateTag();
  const form = useForm<TagFormValues>({
    defaultValues: tagFormDefaults(tag),
    resolver: zodResolver(TagFormSchema),
  });
  const {
    control,
    handleSubmit,
    setError,
    formState: { isSubmitting },
  } = form;

  async function handleSave(body: TagFormValues) {
    try {
      if (tag) {
        await updateTag.mutateAsync({
          params: { path: { tagId: tag.id } },
          body,
        });
      } else {
        await createTag.mutateAsync({ body });
      }
      onSaved();
    } catch (error) {
      if (isApiError(error, 409)) {
        setError(
          "text",
          { message: "A tag with this name already exists" },
          { shouldFocus: true }
        );
      } else {
        showFormError(error, form);
      }
    }
  }

  return (
    <form onSubmit={handleSubmit(handleSave)}>
      <TextInput
        name="text"
        control={control}
        label="Name"
        placeholder="Tag"
        withAsterisk
        data-autofocus
      />
      <Textarea
        name="comment"
        control={control}
        label="Comment"
        placeholder="Comment"
        resize="vertical"
        autosize
        spellCheck={false}
        autoCapitalize="off"
        minRows={3}
      />
      <Group justify="flex-end" mt="sm" gap={5} wrap="nowrap">
        <Button type="submit" loading={isSubmitting}>
          Save
        </Button>
      </Group>
    </form>
  );
}
