import { useNavigate, useSearch } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ActionIcon, Tooltip } from "@mantine/core";
import { useTranslation } from "react-i18next";
import { modals } from "@mantine/modals";
import { IconSquareRoundedMinusFilled } from "@tabler/icons-react";
import { deleteLanguageConfirm } from "#resources/modals";
import { query } from "#settings/api/queries";
import { mutation } from "#language/api/mutations";

export function DeleteLanguageButton() {
  const { t } = useTranslation("page", { keyPrefix: "languages" });
  const { langId } = useSearch({ from: "/languages" });
  const navigate = useNavigate({ from: "/languages" });
  const deleteLanguage = mutation.useDeleteLanguage();
  const { data: appState } = useSuspenseQuery(query.appState());
  const selectedLangName = appState.languageChoices.filter(
    (lang) => lang.id === langId
  )[0]?.name;

  function handleClick() {
    if (selectedLangName && langId) {
      modals.openConfirmModal(
        deleteLanguageConfirm(
          selectedLangName,
          () => void deleteSelected(langId)
        )
      );
    }
  }

  /**
   * Unselects the language first: the form would otherwise refetch the
   * deleted language and get a 404.
   */
  async function deleteSelected(languageId: number) {
    await navigate({
      search: (prev) => ({ ...prev, langId: undefined, textDir: undefined }),
    });
    deleteLanguage.mutate({ params: { path: { languageId } } });
  }

  return (
    <Tooltip label={t("deleteLangLabel")}>
      <ActionIcon
        variant="transparent"
        color="red"
        onClick={handleClick}
        aria-label={t("deleteLangLabel")}
        size="sm"
        style={{ backgroundColor: "transparent" }}
        loading={deleteLanguage.isPending}
        disabled={!selectedLangName}>
        <IconSquareRoundedMinusFilled />
      </ActionIcon>
    </Tooltip>
  );
}
