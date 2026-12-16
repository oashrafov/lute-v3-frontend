import type { NotificationData } from "@mantine/notifications";
import { IconLanguage, IconLanguageOff } from "@tabler/icons-react";

const notificationsDefault: Partial<NotificationData> = {
  position: "bottom-right",
  autoClose: 3000,
  withCloseButton: false,
  withBorder: true,
  color: "green",
};

export const languageCreated: NotificationData = {
  ...notificationsDefault,
  title: "Language added",
  message: null,
  icon: <IconLanguage />,
};

export const languageUpdated: NotificationData = {
  ...notificationsDefault,
  title: "Language saved",
  message: null,
  icon: <IconLanguage />,
};

export const languageDeleted: NotificationData = {
  ...notificationsDefault,
  title: "Language deleted",
  message: null,
  icon: <IconLanguageOff />,
  color: "red",
};
