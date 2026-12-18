import { useState } from "react";
import { getRouteApi } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { modals } from "@mantine/modals";
import { EditHeader, type EditMode } from "./components/EditHeader/EditHeader";
import { mutation } from "#book/api/mutations";
import {
  PageTextFormSchema,
  type PageTextFormValues,
} from "#book/forms/schemas";
import { useBookQuery } from "#book/hooks/useBookQuery";
import { usePageQuery } from "#book/hooks/usePageQuery";
import { useView } from "#book/hooks/useView";
import { Textarea } from "#common/Textarea/Textarea";
import { deletePageConfirm } from "#resources/modals";
import classes from "./EditView.module.css";

const route = getRouteApi("/books/$bookId/pages/$pageNum/");

export function EditView() {
  const { textDirection } = route.useRouteContext();
  const { bookId, pageNum } = route.useParams();
  const navigate = route.useNavigate();
  const { data: book } = useBookQuery();
  const { data: page } = usePageQuery();
  const { setView } = useView();
  const [mode, setMode] = useState<EditMode>("edit");
  const updatePage = mutation.useUpdatePage();
  const addPage = mutation.useAddPage();
  const deletePage = mutation.useDeletePage();

  const {
    control,
    handleSubmit,
    reset,
    setFocus,
    formState: { isSubmitting },
  } = useForm<PageTextFormValues>({
    defaultValues: { text: page.text },
    resolver: zodResolver(PageTextFormSchema),
  });

  /** The reader opens the page, which saves its new words. */
  function readPage(num: number) {
    return navigate({
      params: { bookId, pageNum: num },
      search: (s) => ({ ...s, view: "default" as const }),
    });
  }

  function handleAdd(position: "before" | "after") {
    setMode({ add: position });
    reset({ text: "" });
    setFocus("text");
  }

  function handleCancel() {
    if (mode === "edit") {
      setView("default");
    } else {
      setMode("edit");
      reset({ text: page.text });
    }
  }

  async function handleSave({ text }: PageTextFormValues) {
    try {
      if (mode === "edit") {
        await updatePage.mutateAsync({
          params: { path: { bookId, pageNum } },
          body: { text },
        });
        await readPage(pageNum);
      } else {
        const newPageNum = mode.add === "before" ? pageNum : pageNum + 1;
        // Settles once the book's new page count is fetched, so the route
        // doesn't redirect the new page number back to the last page.
        await addPage.mutateAsync({
          params: { path: { bookId } },
          body: { pageNum: newPageNum, text },
        });
        await readPage(newPageNum);
      }
    } catch {
      // The mutation cache has shown the error.
    }
  }

  function handleDelete() {
    const pageCountBeforeDelete = book.pageCount;
    modals.openConfirmModal(
      deletePageConfirm(pageNum, () =>
        deletePage.mutate(
          { params: { path: { bookId, pageNum } } },
          {
            onSuccess: () =>
              readPage(Math.min(pageNum, pageCountBeforeDelete - 1)),
          }
        )
      )
    );
  }

  return (
    <form onSubmit={handleSubmit(handleSave)}>
      <EditHeader
        mode={mode}
        isSaving={isSubmitting}
        isDeleting={deletePage.isPending}
        onAddBefore={() => handleAdd("before")}
        onAddAfter={() => handleAdd("after")}
        onDelete={handleDelete}
        onCancel={handleCancel}
      />
      <Textarea
        name="text"
        control={control}
        className={classes.textarea}
        wrapperProps={{ dir: textDirection }}
        size="lg"
        autosize
        minRows={4}
        spellCheck={false}
        autoCapitalize="off"
        autoFocus
        aria-label={
          mode === "edit"
            ? `Text of page ${pageNum}`
            : `Text of the new page ${mode.add} page ${pageNum}`
        }
      />
    </form>
  );
}
