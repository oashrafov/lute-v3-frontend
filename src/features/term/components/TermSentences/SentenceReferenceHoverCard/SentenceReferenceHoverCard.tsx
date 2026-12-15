import { type ReactNode } from "react";
import { useSearch } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { HoverCard, ScrollAreaAutosize } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { SentenceTextPreview } from "../SentenceTextPreview/SentenceTextPreview";
import { query } from "#book/api/queries";
import type { Reference } from "#api/types";

interface SentenceReferenceHoverCard {
  children: ReactNode;
  referenceData: Reference;
}

export function SentenceReferenceHoverCard({
  children,
  referenceData,
}: SentenceReferenceHoverCard) {
  const [opened, { close, open }] = useDisclosure(false);
  const { textDir } = useSearch({ strict: false });
  // The page is fetched the first time the card opens.
  const { data: pageData } = useQuery({
    ...query.page(referenceData.bookId, referenceData.pageNumber),
    enabled: opened,
  });

  return (
    <HoverCard width={280} shadow="md" onOpen={open} onClose={close}>
      <HoverCard.Target>{children}</HoverCard.Target>
      <HoverCard.Dropdown w={600} hidden={!pageData}>
        {pageData && textDir && (
          <ScrollAreaAutosize mah={300} type="hover">
            <SentenceTextPreview
              paragraphs={pageData.paragraphs}
              sentenceId={referenceData.sentenceId}
              textDir={textDir}
            />
          </ScrollAreaAutosize>
        )}
      </HoverCard.Dropdown>
    </HoverCard>
  );
}
