import { useEffect } from "react";
import { useSearch } from "@tanstack/react-router";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import type { UseFormReset } from "react-hook-form";
import type { LanguageForm } from "#language/forms/schemas";
import { query } from "#language/api/queries";

export function usePopulateForm(reset: UseFormReset<LanguageForm>) {
  const { langName, langId } = useSearch({ strict: false });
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

  const values = preset || lang;
  const isSuccess = presetIsSuccess || langIsSuccess;
  const isLoading = presetIsLoading || langIsLoading;

  useEffect(() => {
    if (isSuccess && values) {
      reset(values);
    }
  }, [values, isSuccess, reset]);

  useEffect(() => {
    if (!langId) {
      reset(defaults);
    }
  }, [langId, reset, defaults]);

  useEffect(() => {
    if (!langName) {
      reset(defaults);
    }
  }, [langName, reset, defaults]);

  return { isSuccess, isLoading };
}
