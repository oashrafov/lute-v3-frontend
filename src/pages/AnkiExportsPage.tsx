import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import {
  Alert,
  Anchor,
  Button,
  Group,
  Modal,
  Stack,
  Text,
} from "@mantine/core";
import { IconAlertTriangle, IconPlus } from "@tabler/icons-react";
import { PageContainer } from "#common/PageContainer/PageContainer";
import { PageTitle } from "#common/PageTitle/PageTitle";
import { HotkeyScope } from "#common/HotkeyScope/HotkeyScope";
import { getErrorMessage } from "#api/errors";
import type { AnkiSpec } from "#api/types";
import { query } from "#anki/api/queries";
import { AnkiSpecForm } from "#anki/components/AnkiSpecForm/AnkiSpecForm";
import { AnkiSpecsTable } from "#anki/components/AnkiSpecsTable/AnkiSpecsTable";
import { query as settingsQuery } from "#settings/api/queries";

/** The spec form shows a new spec, or the spec to edit. */
type Editing = { spec?: AnkiSpec } | null;

export function AnkiExportsPage() {
  const { data: settings } = useSuspenseQuery(settingsQuery.settings());
  const collection = useQuery({
    ...query.collection(settings.ankiconnectUrl),
    enabled: settings.useAnkiconnect,
  });
  const specErrors = useQuery({
    ...query.specErrors(collection.data!),
    enabled: !!collection.data,
  });
  const [editing, setEditing] = useState<Editing>(null);

  const errors = new Map(
    (specErrors.data ?? []).map((e) => [e.specId, e.errors])
  );

  return (
    <PageContainer w="75%">
      <PageTitle>Anki exports</PageTitle>
      <Stack gap="md">
        <Text size="sm">
          An export adds an Anki note for each term that matches its criteria,
          when you create Anki cards from the terms list or the reader. Lute
          uses the AnkiConnect add-on of Anki at{" "}
          <Text span ff="monospace" size="sm">
            {settings.ankiconnectUrl}
          </Text>
          .
        </Text>

        {!settings.useAnkiconnect && (
          <Alert color="yellow" icon={<IconAlertTriangle />}>
            Exporting to Anki is off. Turn it on in{" "}
            <Anchor component={Link} to="/settings">
              Settings
            </Anchor>
            .
          </Alert>
        )}
        {collection.isError && (
          <Alert
            color="red"
            icon={<IconAlertTriangle />}
            title="Can't read your Anki"
            role="alert">
            <Stack gap={5} align="flex-start">
              <Text size="sm">{getErrorMessage(collection.error)}</Text>
              <Button
                size="xs"
                variant="light"
                loading={collection.isFetching}
                onClick={() => void collection.refetch()}>
                Try again
              </Button>
            </Stack>
          </Alert>
        )}

        <Group justify="flex-end">
          <Button
            leftSection={<IconPlus size={16} />}
            disabled={!collection.data}
            onClick={() => setEditing({})}>
            New export
          </Button>
        </Group>

        <AnkiSpecsTable
          errors={errors}
          editable={!!collection.data}
          onEdit={(spec) => setEditing({ spec })}
        />
      </Stack>

      <Modal
        opened={editing !== null && !!collection.data}
        onClose={() => setEditing(null)}
        title={editing?.spec ? `Edit ${editing.spec.name}` : "New Anki export"}
        size="lg">
        <HotkeyScope>
          {collection.data && editing && (
            <AnkiSpecForm
              key={editing.spec?.id ?? "new"}
              spec={editing.spec}
              collection={collection.data}
              onSaved={() => setEditing(null)}
              onCancel={() => setEditing(null)}
            />
          )}
        </HotkeyScope>
      </Modal>
    </PageContainer>
  );
}
