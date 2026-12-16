import { useEffect } from "react";
import { useSearch } from "@tanstack/react-router";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import type { UseFormReset } from "react-hook-form";
import type { LanguageForm } from "#language/forms/schemas";
import { query } from "#language/api/queries";

/**
 * Fills the form with the preset named in the search (langName), else the
 * language being edited, else the defaults of a new language.
 */
export function usePopulateForm(
  reset: UseFormReset<LanguageForm>,
  langId: number | undefined
) {
  const { langName } = useSearch({ strict: false });
  const { data: defaults } = useSuspenseQuery(query.defaults());
  const {
    data: preset,
    isSuccess: presetIsSuccess,
    isLoading: presetIsLoading,
  } = useQuery({ ...query.preset(langName ?? ""), enabled: !!langName });
  const {
    data: lang,
    isSuccess: langIsSuccess,
    isLoading: langIsLoading,
  } = useQuery({
    ...query.detail(langId ?? 0),
    enabled: langId !== undefined && langId > 0,
  });

  const isSuccess = presetIsSuccess || langIsSuccess;
  const isLoading = presetIsLoading || langIsLoading;

  // One effect, so the preset, else the selected language, else the defaults
  // win: separate effects reset to the defaults after the language when the
  // preset was cleared.
  useEffect(() => {
    if (langName) {
      if (preset) reset(preset);
    } else if (langId) {
      if (lang) reset(lang);
    } else {
      reset(defaults);
    }
  }, [langName, langId, preset, lang, defaults, reset]);

  return { isSuccess, isLoading };
}
