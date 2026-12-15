import { Link } from "@tanstack/react-router";
import { Button, Group, Text, ThemeIcon } from "@mantine/core";
import {
  IconArchiveFilled,
  IconCircleCheckFilled,
  IconHeadphonesFilled,
} from "@tabler/icons-react";
import type { BookListItem } from "#api/types";

interface TitleCell {
  book: BookListItem;
}

export function TitleCell({ book }: TitleCell) {
  const id = book.id;
  const title = book.title;
  const currentPage = book.currentPage;
  const pageCount = book.pageCount;
  const isCompleted = book.completed;
  const isArchived = book.archived;
  const hasAudio = book.audioFilename !== null;

  return (
    <Group gap={5} align="center" wrap="nowrap" maw={400}>
      <ThemeIcon
        size="sm"
        color={isCompleted ? "green.6" : "dark.1"}
        variant="transparent">
        <IconCircleCheckFilled />
      </ThemeIcon>
      <Button
        c="inherit"
        fw="normal"
        td="none"
        variant="subtle"
        size="compact-sm"
        renderRoot={(props) => (
          <Link
            to="/books/$bookId/pages/$pageNum"
            params={{ bookId: id, pageNum: currentPage }}
            {...props}
          />
        )}>
        {title}
      </Button>
      {currentPage > 1 && currentPage !== pageCount && (
        <Text component="span" size="xs" c="dimmed">
          ({currentPage}/{pageCount})
        </Text>
      )}
      {hasAudio && (
        <ThemeIcon size="xs" variant="transparent" color="dimmed" opacity="0.4">
          <IconHeadphonesFilled />
        </ThemeIcon>
      )}
      {isArchived && (
        <ThemeIcon size="xs" variant="transparent" color="dimmed" opacity="0.4">
          <IconArchiveFilled />
        </ThemeIcon>
      )}
    </Group>
  );
}
