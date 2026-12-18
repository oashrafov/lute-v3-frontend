import { Menu } from "@mantine/core";
import { IconFileExport } from "@tabler/icons-react";
import { apiUrl } from "#api/client";

interface ExportUnknownTermsItemProps {
  bookId: number;
  iconSize?: number;
}

export function ExportUnknownTermsItem({
  bookId,
  iconSize,
}: ExportUnknownTermsItemProps) {
  return (
    <Menu.Item
      component="a"
      href={apiUrl("/books/{bookId}/unknown-terms", { path: { bookId } })}
      download
      leftSection={<IconFileExport size={iconSize} />}>
      Export unknown terms
    </Menu.Item>
  );
}
