import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { modals } from "@mantine/modals";
import { forgetTerm, mutation } from "#term/api/mutations";
import { deleteTermConfirm } from "#resources/modals";
import type { Term } from "#api/types";
import {
  TermFormSchema,
  termFormDefaults,
  toTermCreate,
  toTermUpdate,
  type TermForm,
} from "#term/forms/schemas";

/**
 * The form of a term: a saved one (edited), a new one with its text filled in
 * (id null, from a selection on a page), or a blank new one.
 *
 * onDeleteSuccess must stop showing the term (close the form, navigate away);
 * it defaults to onSubmitSuccess.
 */
export function useTermForm(
  term: Term | undefined,
  languageId: number | undefined,
  onSubmitSuccess?: () => void,
  onDeleteSuccess?: () => void | Promise<unknown>
) {
  const queryClient = useQueryClient();
  const methods = useForm<TermForm>({
    resolver: zodResolver(TermFormSchema),
    defaultValues: termFormDefaults(term),
  });

  const createTermMutation = mutation.useCreateTerm();
  const updateTermMutation = mutation.useUpdateTerm();
  const deleteTermMutation = mutation.useDeleteTerm();

  const termId = term?.id ?? null;
  const prefilled = term !== undefined && termId === null;

  function handleSubmit(data: TermForm) {
    if (termId !== null) {
      updateTermMutation.mutate(
        { params: { path: { termId } }, body: toTermUpdate(data) },
        { onSuccess: () => onSubmitSuccess?.() }
      );
    } else if (languageId !== undefined) {
      createTermMutation.mutate(
        { body: toTermCreate(data, languageId) },
        {
          onSuccess: () => {
            if (prefilled) {
              methods.reset();
            }
            onSubmitSuccess?.();
          },
        }
      );
    }
  }

  async function deleteTerm(termId: number) {
    try {
      await deleteTermMutation.mutateAsync({ params: { path: { termId } } });
    } catch {
      // The mutation cache has shown the error.
      return;
    }
    await (onDeleteSuccess ?? onSubmitSuccess)?.();
    forgetTerm(queryClient, termId);
  }

  function handleDeleteTerm() {
    if (!term || termId === null) return;
    modals.openConfirmModal(
      deleteTermConfirm(term.text, () => void deleteTerm(termId))
    );
  }

  return {
    methods,
    handleDeleteTerm,
    onSubmit: methods.handleSubmit(handleSubmit),
  };
}
