import { useState } from "react";
import { useSuspenseQuery } from "@tanstack/react-query";
import { InputClearButton, Text, Tooltip } from "@mantine/core";
import { notifications } from "@mantine/notifications";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  IconHeading,
  IconHeadphones,
  IconLink,
  IconTags,
} from "@tabler/icons-react";
import { FileInput } from "#common/FileInput/FileInput";
import { TextInput } from "#common/TextInput/TextInput";
import { TagsInput } from "#common/TagsInput/TagsInput";
import { FormButtons } from "#common/FormButtons/FormButtons";
import type { BookListItem } from "#api/types";
import { mutation } from "#book/api/mutations";
import {
  EditBookFormSchema,
  editBookFormDefaults,
  toBookUpdate,
  type EditBookForm as EditBookFormValues,
} from "#book/forms/schemas";
import { bookUpdated } from "#book/resources/notifications";
import type { TextDirection } from "#resources/types";
import { query } from "#settings/api/queries";

interface EditBookFormProps {
  book: BookListItem;
  textDirection: TextDirection;
  onAction: () => void;
}

export function EditBookForm({
  book,
  onAction,
  textDirection,
}: EditBookFormProps) {
  const { data: appState } = useSuspenseQuery(query.appState());
  const updateBook = mutation.useUpdateBook();
  const replaceAudio = mutation.useReplaceAudio();
  const removeAudio = mutation.useRemoveAudio();
  const [existingAudioName, setExistingAudioName] = useState(
    book.audioFilename
  );

  const {
    control,
    setValue,
    watch,
    handleSubmit: handleFormSubmit,
    formState: { isSubmitting },
  } = useForm<EditBookFormValues>({
    defaultValues: editBookFormDefaults(book),
    resolver: zodResolver(EditBookFormSchema),
  });

  const hasAudioFile = !!watch("audioFile");

  function handleClearAudio() {
    setExistingAudioName(null);
    setValue("audioFile", null);
  }

  async function handleSubmit(values: EditBookFormValues) {
    const bookId = book.id;
    try {
      await updateBook.mutateAsync({
        params: { path: { bookId } },
        body: toBookUpdate(values),
      });
      if (values.audioFile) {
        await replaceAudio.mutateAsync({ bookId, audioFile: values.audioFile });
      } else if (book.audioFilename !== null && existingAudioName === null) {
        await removeAudio.mutateAsync({ params: { path: { bookId } } });
      }
    } catch {
      // The mutation cache has shown the error.
      return;
    }
    notifications.show(bookUpdated(values.title));
    onAction();
  }

  return (
    <form onSubmit={handleFormSubmit(handleSubmit)}>
      <TextInput
        name="title"
        control={control}
        label="Title"
        wrapperProps={{ dir: textDirection }}
        required
        withAsterisk
        leftSection={<IconHeading />}
      />

      <FileInput
        name="audioFile"
        control={control}
        label="Audio file"
        description=".mp3, .m4a, .wav, .ogg, .opus, .aac, .flac, .webm"
        accept="audio/mpeg, audio/ogg, audio/mp4, audio/wav, audio/opus, audio/aac, audio/flac, audio/webm"
        leftSection={<IconHeadphones />}
        placeholder={
          existingAudioName && (
            <Text component="span" size="sm" lineClamp={1}>
              {existingAudioName}
            </Text>
          )
        }
        styles={{ placeholder: { color: "unset" } }}
        rightSection={
          (existingAudioName || hasAudioFile) && (
            <Tooltip label="Remove audio">
              <InputClearButton onClick={handleClearAudio} />
            </Tooltip>
          )
        }
      />

      <TextInput
        name="source"
        control={control}
        label="Source URL"
        leftSection={<IconLink />}
      />

      <TagsInput
        name="tags"
        control={control}
        label="Tags"
        data={appState.bookTags}
        leftSection={<IconTags />}
      />

      <FormButtons discardCallback={onAction} okLoading={isSubmitting} />
    </form>
  );
}
