import { getRouteApi } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { DictsPane } from "#language/components/DictsPane/DictsPane";
import { TermForm } from "#term/components/TermForm/TermForm";
import { TermImageProvider } from "#term/store/termImageContext";
import { query as termQuery } from "#term/api/queries";
import { TermPageLayout } from "./TermPage/TermPageLayout";
import { query } from "#language/api/queries";

const route = getRouteApi("/terms/$termId");

export function EditTermPage() {
  const { t } = useTranslation("page", { keyPrefix: "newEditTerm" });
  const { termId } = route.useParams();
  const navigate = route.useNavigate();
  const { textDirection } = route.useRouteContext();
  const { data: term } = useSuspenseQuery(termQuery.detail(termId));
  const { data: language } = useSuspenseQuery(query.detail(term.languageId));

  const dictTabs = (
    <DictsPane
      key={term.text}
      dictionaries={language.dictionaries.filter(
        (dict) => dict.usedFor === "terms"
      )}
      termText={term.text}
      languageId={term.languageId}
    />
  );
  const termForm = (
    <TermForm
      term={term}
      languageId={term.languageId}
      onDeleteSuccess={() => navigate({ to: "/terms" })}
    />
  );

  return (
    <TermImageProvider>
      <TermPageLayout
        title={t("titleEdit")}
        showAll
        dictTabs={dictTabs}
        termForm={termForm}
        showLanguageCards={false}
        textDirection={textDirection}
      />
    </TermImageProvider>
  );
}
