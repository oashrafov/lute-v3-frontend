import type { LanguageStats } from "#api/types";

const DAY_MS = 24 * 60 * 60 * 1000;

function addDays(isoDate: string, days: number) {
  const date = new Date(Date.parse(`${isoDate}T00:00:00Z`) + days * DAY_MS);
  return date.toISOString().slice(0, 10);
}

/** Starts at 0 the day before the first read, so a first day of reading draws a line. */
export function runningTotalsByDay(languages: LanguageStats[]) {
  const readDates = languages.flatMap((l) => l.days.map((d) => d.date)).sort();
  if (readDates.length === 0) return [];

  const totalsByDate = languages.map(
    (l) => new Map(l.days.map((d) => [d.date, d.runningTotal]))
  );
  const lastTotals = languages.map(() => 0);
  const rows: Record<string, string | number>[] = [];
  const lastDate = readDates[readDates.length - 1];
  for (
    let date = addDays(readDates[0], -1);
    date <= lastDate;
    date = addDays(date, 1)
  ) {
    const row: Record<string, string | number> = { date };
    languages.forEach((language, i) => {
      lastTotals[i] = totalsByDate[i].get(date) ?? lastTotals[i];
      row[language.name] = lastTotals[i];
    });
    rows.push(row);
  }
  return rows;
}
