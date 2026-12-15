import { Divider, List, ListItem, Paper, Text } from "@mantine/core";
import type { Reference } from "#api/types";
import { SentenceReference } from "../SentenceReference/SentenceReference";
import classes from "./TermVariationItem.module.css";

interface TermVariationItem {
  term: string;
  references: Reference[];
}

export function TermVariationItem({ term, references }: TermVariationItem) {
  return (
    <Paper withBorder radius={4} style={{ overflow: "hidden" }}>
      <Text className={classes.term}>{term}</Text>
      <Divider />
      <List px={16} py={8} listStyleType="disc" spacing="sm">
        {references.map((reference) => (
          <ListItem
            key={`${reference.bookId}-${reference.pageNumber}-${reference.sentenceId}`}
            pl={0}>
            <SentenceReference data={reference} />
          </ListItem>
        ))}
      </List>
    </Paper>
  );
}
