import { List, Text } from "@mantine/core";
import type { NotificationData } from "@mantine/notifications";
import { IconCards } from "@tabler/icons-react";

export interface AnkiNoteResult {
  term: string;
  exportName: string;
  /** Why the note wasn't added, or null. */
  error: string | null;
}

export function ankiNotesAdded(results: AnkiNoteResult[]): NotificationData {
  const failed = results.filter((r) => r.error);
  const added = results.length - failed.length;
  const title =
    results.length === 0
      ? "No Anki export is for these terms"
      : `Anki notes added: ${added} of ${results.length}`;
  return {
    title,
    message:
      failed.length === 0 ? null : (
        <List size="xs" spacing={2}>
          {failed.map((r) => (
            <List.Item key={`${r.term}-${r.exportName}`}>
              <Text span fz="xs" fw={500}>
                {r.term} ({r.exportName}):
              </Text>{" "}
              {r.error}
            </List.Item>
          ))}
        </List>
      ),
    position: "bottom-right",
    autoClose: failed.length === 0 ? 4000 : 10000,
    withBorder: true,
    icon: <IconCards />,
    color: failed.length === 0 && results.length > 0 ? "green" : "yellow",
  };
}
