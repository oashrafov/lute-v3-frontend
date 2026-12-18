import { useEffect, useState, type KeyboardEvent, type RefObject } from "react";
import { useRouteContext } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Controller } from "react-hook-form";
import {
  ActionIcon,
  Collapse,
  Group,
  InputClearButton,
  Stack,
  rem,
} from "@mantine/core";
import { IconX } from "@tabler/icons-react";
import { ParentTagsField } from "./components/ParentTagsField/ParentTagsField";
import { TranslationField } from "./components/TranslationField/TranslationField";
import { TermField } from "./components/TermField/TermField";
import { TermTagsField } from "./components/TermTagsField/TermTagsField";
import { NotesField } from "./components/NotesField/NotesField";
import { SyncStatusCheckbox } from "./components/SyncStatusCheckbox/SyncStatusCheckbox";
import { PronunciationField } from "./components/PronunciationField/PronunciationField";
import { LoadDictsButton } from "./components/LoadDictsButton";
import { ToLowerCaseButton } from "./components/ToLowerCaseButton";
import { PronunciationButton } from "./components/PronunciationButton";
import { NotesButton } from "./components/NotesButton";
import { TermImagePopover } from "../TermImagePopover/TermImagePopover";
import { FormButtons } from "#common/FormButtons/FormButtons";
import { StatusRadio } from "../StatusRadio/StatusRadio";
import { useTermForm } from "./useTermForm";
import { query } from "#term/api/queries";
import { useTermImageContext } from "#term/hooks/useTermImageContext";
import { apiUrl } from "#api/client";
import { toSavedStatus } from "#term/forms/schemas";
import type { Term, TermStatus } from "#api/types";
import classes from "./TermForm.module.css";

interface TermFormProps {
  /** Omit for a blank new term. */
  term?: Term;
  translationFieldRef?: RefObject<HTMLTextAreaElement | null>;
  onSetTermText?: (text: string) => void;
  onSubmitSuccess?: () => void;
  /**
   * Called after the term is deleted (DELETE, not a status change). It must
   * stop showing the term's data (close the form, leave the term's page)
   * before the form drops the term's cached data. Without it,
   * onSubmitSuccess is called.
   */
  onDeleteSuccess?: () => void | Promise<unknown>;
  showPronunciation?: boolean;
  showNotes?: boolean;
  languageId?: number;
}

export function TermForm({
  term,
  showPronunciation = true,
  showNotes = true,
  translationFieldRef,
  onSetTermText,
  onSubmitSuccess,
  onDeleteSuccess,
  languageId,
}: TermFormProps) {
  const { textDirectionMap } = useRouteContext({ from: "__root__" });
  const textDirection = languageId ? textDirectionMap[languageId] : "ltr";

  const { data: tags } = useSuspenseQuery(query.tagSuggestions());
  const editMode = term !== undefined && term.id !== null;
  const prefilledMode = term !== undefined && term.id === null;
  // A blank new term starts at its text; otherwise at the translation.
  const blankMode = term === undefined;

  const {
    methods: { control, getValues, setValue, watch },
    onSubmit,
    handleDeleteTerm,
  } = useTermForm(term, languageId, onSubmitSuccess, onDeleteSuccess);

  const hasText = !!watch("text");
  const numOfParents = watch("parents").length;
  const image = watch("image");
  const imageUrl =
    image && languageId !== undefined
      ? apiUrl("/userimages/{languageId}/{filename}", {
          path: { languageId, filename: image },
        })
      : null;

  const termImage = useTermImageContext();
  useEffect(
    () =>
      termImage?.registerImageSetter((filename) =>
        setValue("image", filename, { shouldDirty: true })
      ),
    [termImage, setValue]
  );

  const [notesOpened, setNotesOpened] = useState(showNotes);
  const [pronunciationOpened, setPronunciationOpened] =
    useState(showPronunciation);

  function handleParentSubmit(val: string) {
    const parent: { value: string; status: TermStatus } = JSON.parse(val);

    const parents = [...getValues().parents, parent.value];
    const hasSingleParent = parents.length === 1;

    if (hasSingleParent) {
      setValue("status", toSavedStatus(parent.status));
    }
    setValue("syncStatus", hasSingleParent);
    setValue("parents", parents);
  }

  function handleParentClick(parent: string) {
    console.log(parent);
    // setActiveTerm(
    //   {
    //     data: parent,
    //     langId: language.id,
    //     type: "multi",
    //     textitems: [],
    //   },
    //   false
    // );
  }

  function handleClearTags() {
    setValue("tags", []);
  }

  function handleKeydown(e: KeyboardEvent) {
    const target = e.target as HTMLInputElement | HTMLFormElement;

    if (e.key === "Enter" && target.type !== "submit") {
      if (target.type !== "textarea") {
        e.preventDefault();
      }
      if (e.ctrlKey) {
        if (target instanceof HTMLFormElement) {
          target.requestSubmit();
        }
      }
    }
  }

  function handleToLowerCase() {
    setValue("text", getValues().text.toLowerCase());
  }

  return (
    <form onSubmit={onSubmit} onKeyDown={handleKeydown}>
      <div className={`${classes.termBox} ${classes.fieldBox}`}>
        <TermField
          control={control}
          autoFocus={blankMode}
          readOnly={editMode}
          variant={editMode ? "filled" : "default"}
          wrapperProps={{ dir: textDirection }}
          rightSection={
            <ToLowerCaseButton
              disabled={!hasText}
              onClick={handleToLowerCase}
            />
          }
        />
        {!prefilledMode && !editMode && (
          <LoadDictsButton
            disabled={!hasText}
            onClick={() => onSetTermText?.(getValues().text)}
          />
        )}
        {editMode && (
          <>
            <PronunciationButton
              onClick={() => setPronunciationOpened((v) => !v)}
              variant={pronunciationOpened ? "light" : "subtle"}
            />
            <NotesButton
              onClick={() => setNotesOpened((v) => !v)}
              variant={notesOpened ? "light" : "subtle"}
            />
          </>
        )}
      </div>
      <ParentTagsField
        control={control}
        termText={getValues().text}
        onOptionSubmit={handleParentSubmit}
        onTagClick={handleParentClick}
        languageId={languageId}
      />
      <Collapse expanded={pronunciationOpened}>
        <PronunciationField control={control} />
      </Collapse>
      <div className={`${classes.translationBox} ${classes.fieldBox}`}>
        <TranslationField
          control={control}
          autoFocus={!blankMode}
          wrapperProps={{ dir: textDirection }}
          inputRef={translationFieldRef}
        />
        {imageUrl && (
          <Stack gap={2} align="center">
            <TermImagePopover src={imageUrl} />
            <ActionIcon
              size="xs"
              variant="subtle"
              color="gray"
              aria-label="Remove the image"
              onClick={() => setValue("image", null, { shouldDirty: true })}>
              <IconX />
            </ActionIcon>
          </Stack>
        )}
      </div>
      <Collapse expanded={notesOpened}>
        <NotesField control={control} disabled />
      </Collapse>
      <Group dir="ltr" gap="md" style={{ rowGap: rem(7) }} mb={5}>
        <Controller
          name="status"
          control={control}
          render={({ field: { value, ref, onChange, ...field } }) => (
            <StatusRadio
              {...field}
              value={String(value)}
              onChange={(status) => onChange(Number(status))}
            />
          )}
        />
        <SyncStatusCheckbox control={control} disabled={numOfParents !== 1} />
      </Group>
      <TermTagsField
        control={control}
        data={tags}
        rightSection={<InputClearButton onClick={handleClearTags} />}
      />

      <FormButtons
        okDisabled={!hasText || (!editMode && languageId === undefined)}
        discardLabel={editMode ? "Delete" : undefined}
        discardCallback={handleDeleteTerm}
      />
    </form>
  );
}
