import { Link } from "@tanstack/react-router";
import { Button, Text } from "@mantine/core";
import type { TermListItem } from "#api/types";

interface TermCell {
  term: TermListItem;
}

export function TermCell({ term }: TermCell) {
  return (
    <Button
      maw={290}
      variant="subtle"
      size="compact-sm"
      renderRoot={(props) => (
        <Link to="/terms/$termId" params={{ termId: term.id }} {...props} />
      )}
      style={{ color: "inherit", textDecoration: "none" }}>
      <Text size="sm" lineClamp={1} truncate>
        {term.text}
      </Text>
    </Button>
  );
}
