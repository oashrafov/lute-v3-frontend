import {
  expect,
  test,
  type APIRequestContext,
  type Page,
} from "@playwright/test";
import { createBook, failOnAppErrors, newWord } from "./helpers";

failOnAppErrors();

/** Reads a page of a new book, so there is a streak of at least a day. */
async function readAPage(request: APIRequestContext) {
  const bookId = await createBook(request, {
    title: `Streak ${newWord()}`,
    text: `${newWord()} ${newWord()}.`,
  });
  const opened = await request.post(`/api/books/${bookId}/pages/1/open`);
  expect(opened.ok()).toBe(true);
  const read = await request.post(`/api/books/${bookId}/pages/1/read`, {
    data: { markRestAsKnown: false },
  });
  expect(read.ok()).toBe(true);
  const state = await (await request.get("/api/app/state")).json();
  const days: number = state.readingStreak;
  expect(days).toBeGreaterThan(0);
  return days;
}

/**
 * Serves the user settings with "Show reading streak on home page" set:
 * the api doesn't save settings yet.
 */
async function showStreakOnHome(page: Page, show: boolean) {
  await page.route("**/api/settings/form", async (route) => {
    const response = await route.fetch();
    const settings = await response.json();
    await route.fulfill({
      response,
      json: { ...settings, showStreakOnHome: show },
    });
  });
}

function streak(page: Page) {
  return page.getByRole("status", { name: /-day reading streak$/ });
}

test("the home page shows the reading streak when the setting is on", async ({
  page,
  request,
}) => {
  const days = await readAPage(request);
  await showStreakOnHome(page, true);
  await page.goto("/");
  await expect(streak(page)).toHaveAccessibleName(`${days}-day reading streak`);
});

test("the home page hides the reading streak when the setting is off", async ({
  page,
  request,
}) => {
  await readAPage(request);
  await showStreakOnHome(page, false);
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Books" })).toBeVisible();
  await expect(streak(page)).toHaveCount(0);
});

test("the statistics page shows the reading streak", async ({
  page,
  request,
}) => {
  const days = await readAPage(request);
  await page.goto("/stats");
  await expect(streak(page)).toHaveAccessibleName(`${days}-day reading streak`);
});
