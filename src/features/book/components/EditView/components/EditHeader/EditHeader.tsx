import { getRouteApi } from "@tanstack/react-router";
import {
  ActionIcon,
  Button,
  Group,
  Paper,
  Stack,
  Text,
  Tooltip,
} from "@mantine/core";
import {
  IconFileArrowLeft,
  IconFileArrowRight,
  IconFileCheck,
  IconFileXFilled,
} from "@tabler/icons-react";
import { PageCounter } from "#book/components/common/PageCounter";
import { useBookQuery } from "#book/hooks/useBookQuery";

const route = getRouteApi("/books/$bookId/pages/$pageNum/");

export type EditMode = "edit" | { add: "before" | "after" };

interface EditHeaderProps {
  mode: EditMode;
  isSaving: boolean;
  isDeleting: boolean;
  onAddBefore: () => void;
  onAddAfter: () => void;
  onDelete: () => void;
  onCancel: () => void;
}

export function EditHeader({
  mode,
  isSaving,
  isDeleting,
  onAddBefore,
  onAddAfter,
  onDelete,
  onCancel,
}: EditHeaderProps) {
  const { data: book } = useBookQuery();
  const { pageNum } = route.useParams();
  const isOnlyPage = book.pageCount === 1;
  const isEditing = mode === "edit";
  // Not the disabled attribute, which would keep the tooltip from showing.
  const deleteDisabled = !isEditing || isOnlyPage;

  return (
    <Paper
      withBorder={false}
      radius={0}
      shadow="sm"
      style={{ padding: "1rem 2rem" }}
      classNames={{ root: "readpage" }}>
      <Group justify="space-between" wrap="nowrap" mb={10}>
        <span>
          {isEditing ? "Editing: " : `New page ${mode.add} page ${pageNum} of `}
          <Text
            display="inline"
            component="h1"
            fw={500}
            fz="inherit"
            lineClamp={1}>
            {book.title}
          </Text>
        </span>
        <Group gap={2} wrap="nowrap" align="center">
          <PageCounter pageCount={book.pageCount} />
          <Tooltip
            label={
              isOnlyPage ? "A book needs at least one page" : "Delete this page"
            }
            position="right">
            <ActionIcon
              size="sm"
              variant="transparent"
              color="red"
              aria-label="Delete this page"
              data-disabled={deleteDisabled || undefined}
              aria-disabled={deleteDisabled}
              loading={isDeleting}
              onClick={() => {
                if (!deleteDisabled) onDelete();
              }}>
              <IconFileXFilled />
            </ActionIcon>
          </Tooltip>
        </Group>
      </Group>
      <Group gap="xs" justify="space-between" wrap="nowrap">
        <Button
          onClick={onAddBefore}
          size="xs"
          disabled={!isEditing}
          leftSection={<IconFileArrowLeft />}>
          Add page before
        </Button>
        <Stack gap={5}>
          <Group gap={5} justify="center" wrap="nowrap">
            <Button
              type="submit"
              color="green"
              size="xs"
              loading={isSaving}
              leftSection={<IconFileCheck />}>
              {isEditing ? "Save" : "Add page"}
            </Button>
            <Button variant="subtle" onClick={onCancel} size="xs">
              Cancel
            </Button>
          </Group>
        </Stack>
        <Button
          onClick={onAddAfter}
          size="xs"
          disabled={!isEditing}
          rightSection={<IconFileArrowRight />}>
          Add page after
        </Button>
      </Group>
    </Paper>
  );
}
