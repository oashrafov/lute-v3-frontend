import type { RefObject } from "react";
import { useQuery } from "@tanstack/react-query";
import { Box, Tabs } from "@mantine/core";
import { TermForm } from "#term/components/TermForm/TermForm";
import { useActiveTermContext } from "#term/hooks/useActiveTermContext";
import type { Term } from "#api/types";
import { query } from "#term/api/queries";
import { TermVariationsList } from "#term/components/TermSentences/TermVariationsList/TermVariationsList";
import { PageSpinner } from "#common/PageSpinner/PageSpinner";
import { useBookQuery } from "#book/hooks/useBookQuery";
import { useTermDeletedHandler } from "#book/hooks/useTermDeletedHandler";

interface TermInfoPane {
  term: Term;
  translationFieldRef: RefObject<HTMLTextAreaElement | null>;
  showPronunciationField?: boolean;
}

export function TermInfoPane({
  term,
  translationFieldRef,
  showPronunciationField,
}: TermInfoPane) {
  const { data: book } = useBookQuery();
  const { data } = useQuery(query.references(book.languageId, term.text));
  const { clearActiveTerm } = useActiveTermContext();
  const handleTermDeleted = useTermDeletedHandler();

  return (
    <Tabs defaultValue="termform">
      <Tabs.List>
        <Tabs.Tab value="termform">Term</Tabs.Tab>
        <Tabs.Tab value="sentences" disabled={!data?.inflections.length}>
          Sentences
        </Tabs.Tab>
      </Tabs.List>

      <Tabs.Panel value="termform">
        <Box p={20}>
          <TermForm
            key={term.text}
            term={term}
            showPronunciation={showPronunciationField}
            translationFieldRef={translationFieldRef}
            onSubmitSuccess={clearActiveTerm}
            onDeleteSuccess={handleTermDeleted}
            languageId={book.languageId}
          />
        </Box>
      </Tabs.Panel>

      <Tabs.Panel value="sentences">
        <Box p={20}>
          {data?.inflections.length ? (
            <TermVariationsList data={data.inflections} />
          ) : (
            <PageSpinner />
          )}
        </Box>
      </Tabs.Panel>
    </Tabs>
  );
}
