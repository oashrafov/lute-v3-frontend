import { useSuspenseQuery } from "@tanstack/react-query";
import { ActionIcon, Badge, Group, List, Table, Text } from "@mantine/core";
import { modals } from "@mantine/modals";
import { IconEdit, IconTrash } from "@tabler/icons-react";
import type { AnkiSpec } from "#api/types";
import { deleteAnkiSpecConfirm } from "#resources/modals";
import { mutation } from "../../api/mutations";
import { query } from "../../api/queries";

interface AnkiSpecsTable {
  /** Spec ids to why they don't work with the user's Anki. */
  errors: Map<number, string[]>;
  onEdit: (spec: AnkiSpec) => void;
  /** False while the user's Anki can't be reached. */
  editable: boolean;
}

export function AnkiSpecsTable({ errors, onEdit, editable }: AnkiSpecsTable) {
  const { data: specs } = useSuspenseQuery(query.specs());
  const deleteSpec = mutation.useDeleteSpec();

  if (specs.length === 0) {
    return <Text c="dimmed">No Anki exports yet.</Text>;
  }

  function handleDelete(spec: AnkiSpec) {
    modals.openConfirmModal(
      deleteAnkiSpecConfirm(spec.name, () =>
        deleteSpec.mutate({ params: { path: { specId: spec.id } } })
      )
    );
  }

  return (
    <Table striped verticalSpacing="xs">
      <Table.Thead>
        <Table.Tr>
          <Table.Th>Name</Table.Th>
          <Table.Th>Deck</Table.Th>
          <Table.Th>Note type</Table.Th>
          <Table.Th>Criteria</Table.Th>
          <Table.Th>Active</Table.Th>
          <Table.Th />
        </Table.Tr>
      </Table.Thead>
      <Table.Tbody>
        {specs.map((spec) => {
          const specErrors = errors.get(spec.id) ?? [];
          return (
            <Table.Tr key={spec.id}>
              <Table.Td>
                <Text size="sm" fw={500}>
                  {spec.name}
                </Text>
                {specErrors.length > 0 && (
                  <List
                    size="xs"
                    c="red"
                    aria-label={`Problems of ${spec.name}`}>
                    {specErrors.map((e) => (
                      <List.Item key={e}>{e}</List.Item>
                    ))}
                  </List>
                )}
              </Table.Td>
              <Table.Td>{spec.deckName}</Table.Td>
              <Table.Td>{spec.noteType}</Table.Td>
              <Table.Td>
                <Text size="sm" ff="monospace">
                  {spec.criteria || "(all terms)"}
                </Text>
              </Table.Td>
              <Table.Td>
                <Badge variant="light" color={spec.active ? "green" : "gray"}>
                  {spec.active ? "Yes" : "No"}
                </Badge>
              </Table.Td>
              <Table.Td>
                <Group gap={2} wrap="nowrap" justify="flex-end">
                  <ActionIcon
                    variant="subtle"
                    aria-label={`Edit ${spec.name}`}
                    disabled={!editable}
                    onClick={() => onEdit(spec)}>
                    <IconEdit size={16} />
                  </ActionIcon>
                  <ActionIcon
                    variant="subtle"
                    color="red"
                    aria-label={`Delete ${spec.name}`}
                    onClick={() => handleDelete(spec)}>
                    <IconTrash size={16} />
                  </ActionIcon>
                </Group>
              </Table.Td>
            </Table.Tr>
          );
        })}
      </Table.Tbody>
    </Table>
  );
}
