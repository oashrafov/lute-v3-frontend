import type { NotificationData } from "@mantine/notifications";
import { IconPencilCancel, IconPencilCheck } from "@tabler/icons-react";
import type { TermImportResult } from "#api/types";

const notificationsDefault: Partial<NotificationData> = {
  position: "bottom-right",
  autoClose: 3000,
  withCloseButton: false,
  withBorder: true,
};

export const termDeleted: NotificationData = {
  ...notificationsDefault,
  title: "Term deleted",
  icon: <IconPencilCancel />,
  color: "red",
  message: "",
};

export const termsDeleted: NotificationData = {
  ...notificationsDefault,
  title: "Terms deleted",
  icon: <IconPencilCancel />,
  color: "red",
  message: "",
};

export const termUpdated: NotificationData = {
  ...notificationsDefault,
  title: "Term updated",
  icon: <IconPencilCheck />,
  color: "green.6",
  message: "",
};

export const termsImported = ({
  created,
  updated,
  skipped,
}: TermImportResult): NotificationData => ({
  ...notificationsDefault,
  title: "Terms imported",
  icon: <IconPencilCheck />,
  color: "green.6",
  message: `Imported ${created}, updated ${updated}, skipped ${skipped}`,
});

export const termCreated: NotificationData = {
  ...notificationsDefault,
  title: "Term created",
  icon: <IconPencilCheck />,
  color: "green.6",
  message: "",
};
