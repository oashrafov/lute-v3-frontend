import { useMutation } from "@tanstack/react-query";
import { notifications } from "@mantine/notifications";
import { API_BASE_PATH } from "#api/apiVersion.gen";
import { fetchClient, unwrap } from "#api/client";
import { query as settingsQuery } from "#settings/api/queries";
import { addNote } from "../api/ankiConnect";
import { query } from "../api/queries";
import {
  ankiNotesAdded,
  type AnkiNoteResult,
} from "../resources/notifications";

export interface AnkiTerm {
  id: number;
  text: string;
  /** Where the term was seen; Lute finds a sentence if there is none. */
  sentence?: string;
}

/**
 * Adds Anki notes for terms: Lute makes the notes from the export specs, and
 * the browser adds them with AnkiConnect. Shows how many were added.
 */
export function useSendToAnki() {
  return useMutation({
    async mutationFn(terms: AnkiTerm[], { client }) {
      const settings = await client.fetchQuery(settingsQuery.settings());
      const url = settings.ankiconnectUrl;
      const collection = await client.fetchQuery(query.collection(url));
      const cards = await unwrap(
        fetchClient.POST("/anki/cards", {
          body: {
            ...collection,
            termIds: terms.map((t) => t.id),
            sentences: terms.flatMap((t) =>
              t.sentence ? [{ termId: t.id, sentence: t.sentence }] : []
            ),
            // Anki downloads the terms' images from the api.
            baseUrl: `${window.location.origin}${API_BASE_PATH}`,
          },
        })
      );
      const texts = new Map(terms.map((t) => [t.id, t.text]));
      const results: AnkiNoteResult[] = [];
      // One at a time, as Anki adds notes one at a time anyway.
      for (const card of cards) {
        results.push({
          term: texts.get(card.termId) ?? String(card.termId),
          exportName: card.exportName,
          error: await addNote(url, card.action),
        });
      }
      return results;
    },
    onSuccess(results) {
      notifications.show(ankiNotesAdded(results));
    },
  });
}
