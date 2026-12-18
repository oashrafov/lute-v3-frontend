import { useSuspenseQuery } from "@tanstack/react-query";
import { LineChart } from "@mantine/charts";
import { Box, Stack, Table, Text, Title } from "@mantine/core";
import type { LanguageStats } from "#api/types";
import { ReadingStreak } from "#components/ReadingStreak/ReadingStreak";
import { runningTotalsByDay } from "#helpers/stats";
import { query } from "#settings/api/queries";
import classes from "./StatisticsPage.module.css";

const SERIES_SLOTS = 8;

/**
 * A language keeps its color when another language gets its first read:
 * slots go by language id, and new languages have higher ids.
 */
function seriesColors(languages: LanguageStats[]) {
  const byId = languages.map((l) => l.languageId).sort((a, b) => a - b);
  return new Map(
    byId.map((id, i) => [
      id,
      i < SERIES_SLOTS
        ? `var(--series-${i + 1})`
        : "var(--mantine-color-dimmed)",
    ])
  );
}

const PERIODS = [
  ["today", "Today"],
  ["week", "Week"],
  ["month", "Month"],
  ["year", "Year"],
  ["total", "Total"],
] as const;

export function StatisticsPage() {
  const { data: stats } = useSuspenseQuery(query.stats());
  const { languages } = stats;
  const colors = seriesColors(languages);

  return (
    <Stack className={classes.stats} p="lg" gap="lg">
      <Box pt="lg">
        <ReadingStreak days={stats.readingStreak} />
      </Box>
      {languages.length === 0 ? (
        <Text c="dimmed" ta="center">
          No reading yet. The words of the pages you mark as read count here.
        </Text>
      ) : (
        <>
          <Box>
            <Title order={2} size="h4" mb="sm">
              Words read, in total
            </Title>
            <LineChart
              h={300}
              data={runningTotalsByDay(languages)}
              dataKey="date"
              series={languages.map((l) => ({
                name: l.name,
                color: colors.get(l.languageId) ?? "",
              }))}
              withLegend
              withDots={false}
              strokeWidth={2}
              curveType="linear"
              gridAxis="y"
              valueFormatter={(value) => value.toLocaleString()}
            />
          </Box>
          <Table striped highlightOnHover aria-label="Words read per language">
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Language</Table.Th>
                {PERIODS.map(([, label]) => (
                  <Table.Th key={label} ta="right">
                    {label}
                  </Table.Th>
                ))}
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {languages.map((language) => (
                <Table.Tr key={language.languageId}>
                  <Table.Td>
                    <span
                      className={classes.swatch}
                      style={{ background: colors.get(language.languageId) }}
                      aria-hidden
                    />
                    {language.name}
                  </Table.Td>
                  {PERIODS.map(([period, label]) => (
                    <Table.Td key={label} ta="right">
                      {language.wordsRead[period].toLocaleString()}
                    </Table.Td>
                  ))}
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </>
      )}
    </Stack>
  );
}
