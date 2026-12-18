import { expect, test } from "@playwright/test";
import { createBook, failOnAppErrors, newWord } from "./helpers";

failOnAppErrors();

test("words read today show in the statistics", async ({ page, request }) => {
  const bookId = await createBook(request, {
    title: `Stats ${newWord()}`,
    text: `${newWord()} ${newWord()} ${newWord()}.`,
  });
  const read = await request.post(`/api/v1/books/${bookId}/pages/1/read`, {
    data: {},
  });
  expect(read.status()).toBe(204);

  await page.goto("/stats");
  const english = page
    .getByRole("table", { name: "Words read per language" })
    .getByRole("row", { name: /English/ });
  const today = Number(
    (await english.getByRole("cell").nth(1).textContent())?.replace(/\D/g, "")
  );
  expect(today).toBeGreaterThanOrEqual(3);
  await expect(page.locator(".recharts-line").first()).toBeVisible();
  await expect(page.getByRole("status", { name: /day/ })).toBeVisible();
});
