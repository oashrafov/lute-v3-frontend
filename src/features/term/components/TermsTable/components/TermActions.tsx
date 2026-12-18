import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button, Menu, Modal, rem } from "@mantine/core";
import { modals } from "@mantine/modals";
import {
  IconCards,
  IconDownload,
  IconEdit,
  IconFileText,
  IconListCheck,
  IconTrashFilled,
  IconUpload,
} from "@tabler/icons-react";
import type { AppTable } from "#resources/table";
import { TermImportForm } from "./TermImportForm";
import { apiUrl } from "#api/client";
import type { TermListItem } from "#api/types";
import { HotkeyScope } from "#common/HotkeyScope/HotkeyScope";
import { query as settingsQuery } from "#settings/api/queries";
import { useSendToAnki } from "#anki/hooks/useSendToAnki";
import { mutation } from "#term/api/mutations";
import { deleteTermsConfirm } from "#resources/modals";

interface TermActions {
  table: AppTable<TermListItem>;
  onSetEditModalOpened: (state: boolean) => void;
}

export function TermActions({ table, onSetEditModalOpened }: TermActions) {
  const [importOpen, setImportOpen] = useState(false);
  const { data: settings } = useQuery(settingsQuery.settings());
  const sendToAnki = useSendToAnki();
  const bulkDeleteTerms = mutation.useBulkDeleteTerms();
  const hasSelection =
    table.getIsSomeRowsSelected() || table.getIsAllRowsSelected();

  function handleSendToAnki() {
    const terms = table
      .getSelectedRowModel()
      .rows.map(({ original }) => ({ id: original.id, text: original.text }));
    sendToAnki.mutate(terms);
  }
  function handleDeleteSelected() {
    const { rowSelection } = table.state;
    const ids = Object.keys(rowSelection)
      .filter((rowId) => rowSelection[rowId])
      .map(Number);
    modals.openConfirmModal(
      deleteTermsConfirm(ids.length, () =>
        bulkDeleteTerms.mutate(
          { body: { ids } },
          { onSuccess: () => table.resetRowSelection() }
        )
      )
    );
  }

  const iconSize = { width: rem(16), height: rem(16) };
  return (
    <>
      <Menu shadow="md">
        <Menu.Target>
          <Button size="xs">Actions</Button>
        </Menu.Target>
        <Menu.Dropdown>
          <Menu.Label>Edit</Menu.Label>
          <Menu.Item
            onClick={() => onSetEditModalOpened(true)}
            disabled={
              !table.getIsSomeRowsSelected() && !table.getIsAllRowsSelected()
            }
            leftSection={<IconEdit style={iconSize} />}>
            Edit selected
          </Menu.Item>
          <Menu.Item
            disabled={!hasSelection || bulkDeleteTerms.isPending}
            onClick={handleDeleteSelected}
            leftSection={<IconTrashFilled style={iconSize} />}>
            Delete selected
          </Menu.Item>

          <Menu.Label>Export</Menu.Label>
          {/* //export all data that is currently in the table (ignore pagination, */}
          {/* sorting, filtering, etc.) */}
          <Menu.Item
            component="a"
            href={apiUrl("/terms/export")}
            leftSection={<IconUpload style={iconSize} />}>
            All
          </Menu.Item>
          {/* //export all rows as seen on the screen (respects pagination, sorting, */}
          {/* filtering, etc.) */}
          <Menu.Item
            disabled={table.getRowModel().rows.length === 0}
            // onClick={() => handleExportRows(table.getRowModel().rows)}
            leftSection={<IconFileText style={iconSize} />}>
            Page
          </Menu.Item>
          <Menu.Item
            disabled={
              !table.getIsSomeRowsSelected() && !table.getIsAllRowsSelected()
            }
            //only export selected rows
            // onClick={() => handleExportRows(table.getSelectedRowModel().rows)}
            leftSection={<IconListCheck style={iconSize} />}>
            Selected
          </Menu.Item>

          {settings?.useAnkiconnect && (
            <Menu.Item
              disabled={!hasSelection || sendToAnki.isPending}
              onClick={handleSendToAnki}
              leftSection={<IconCards style={iconSize} />}>
              Create Anki cards
            </Menu.Item>
          )}

          <Menu.Label>Import</Menu.Label>
          <Menu.Item
            onClick={() => setImportOpen(true)}
            leftSection={<IconDownload style={iconSize} />}>
            Import terms (CSV)
          </Menu.Item>
        </Menu.Dropdown>
      </Menu>

      <Modal
        opened={importOpen}
        onClose={() => setImportOpen(false)}
        title="Import terms">
        <HotkeyScope>
          <TermImportForm onImported={() => setImportOpen(false)} />
        </HotkeyScope>
      </Modal>
    </>
  );
}
