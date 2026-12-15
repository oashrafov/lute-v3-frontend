import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { mutation } from "#book/api/mutations";
import {
  CreateBookFormSchema,
  createBookFormDefaults,
  toBookCreate,
} from "#book/forms/schemas";

export function useCreateBookForm(onSubmitSuccess: () => void) {
  const createBookMutation = mutation.useCreateBook();

  const methods = useForm<
    z.input<typeof CreateBookFormSchema>,
    unknown,
    z.output<typeof CreateBookFormSchema>
  >({
    defaultValues: createBookFormDefaults,
    resolver: zodResolver(CreateBookFormSchema),
    mode: "onBlur",
  });

  function handleResetForm() {
    onSubmitSuccess();
    methods.reset();
  }

  return {
    methods,
    createBookMutation,
    onSubmit: methods.handleSubmit((data) =>
      createBookMutation.mutate(toBookCreate(data), {
        onSuccess: handleResetForm,
      })
    ),
  };
}
