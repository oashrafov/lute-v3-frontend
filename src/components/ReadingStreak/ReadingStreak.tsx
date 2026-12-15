import { Group, Paper, Text } from "@mantine/core";
import { IconFlame } from "@tabler/icons-react";
import { useTranslation } from "react-i18next";

interface ReadingStreak {
  days: number;
}

/** The days in a row with a page read. Shows nothing without a streak. */
export function ReadingStreak({ days }: ReadingStreak) {
  const { t } = useTranslation("page", { keyPrefix: "readingStreak" });
  if (days <= 0) return null;
  const label = t("days", { count: days });
  return (
    <Group justify="center" mb={15}>
      <Paper
        role="status"
        aria-label={label}
        title={t("description")}
        withBorder
        radius="xl"
        px="md"
        py={6}
        bg="var(--mantine-color-orange-light)"
        c="var(--mantine-color-orange-light-color)">
        <Group gap={6} wrap="nowrap">
          <IconFlame size={20} stroke={1.75} aria-hidden />
          <Text span fw={600} size="sm" c="inherit">
            {label}
          </Text>
        </Group>
      </Paper>
    </Group>
  );
}
