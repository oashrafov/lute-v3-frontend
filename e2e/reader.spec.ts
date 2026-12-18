import { expect, test } from "@playwright/test";
import {
  createBook,
  failOnAppErrors,
  newWord,
  openReader,
  popup,
  word,
} from "./helpers";

failOnAppErrors();

test("a new word has no popup, and saving it from the form shows its translation", async ({
  page,
  request,
}) => {
  const target = newWord();
  const bookId = await createBook(request, {
    title: `Reader ${target}`,
    text: `${target} and ${newWord()}. Then ${target} again.`,
  });
  await openReader(page, bookId);

  // Opening the page saved its words as unknown terms.
  await expect(word(page, target)).toHaveAttribute("data-status", "0");
  const termId = await word(page, target).getAttribute("data-word-id");
  expect(termId).toMatch(/^\d+$/);

  const popupResponse = page.waitForResponse((r) =>
    r.url().endsWith(`/api/v1/terms/${termId}/popup`)
  );
  await word(page, target).hover();
  expect(await (await popupResponse).json()).toBeNull();
  // Long enough for a popup to render, if there was one.
  await page.waitForTimeout(500);
  await expect(popup(page)).toHaveCount(0);

  await word(page, target).click();
  await expect(page.getByPlaceholder("Term", { exact: true })).toHaveValue(
    target
  );
  await expect(page.locator('input[type="radio"]:checked')).toHaveValue("1");
  await page.getByPlaceholder("Translation").fill("first translation");
  await page.getByRole("button", { name: "Save" }).click();

  await expect(word(page, target, 0)).toHaveAttribute("data-status", "1");
  await expect(word(page, target, 1)).toHaveAttribute("data-status", "1");
  await page.mouse.move(0, 0);
  await word(page, target, 1).hover();
  await expect(popup(page)).toContainText("first translation");
});

test("the default status shortcuts change the hovered word", async ({
  page,
  request,
}) => {
  const target = newWord();
  const bookId = await createBook(request, {
    title: `Shortcuts ${target}`,
    text: `${target} ${newWord()}.`,
  });
  await openReader(page, bookId);

  await word(page, target).hover();
  // Lute's defaults are key codes: Digit3, ArrowUp, KeyW.
  await page.keyboard.press("3");
  await expect(word(page, target)).toHaveAttribute("data-status", "3");
  await page.keyboard.press("ArrowUp");
  await expect(word(page, target)).toHaveAttribute("data-status", "4");
  await page.keyboard.press("w");
  await expect(word(page, target)).toHaveAttribute("data-status", "99");
});

test("with nothing selected, the next word shortcut selects the first word", async ({
  page,
  request,
}) => {
  const first = newWord();
  const bookId = await createBook(request, {
    title: `Next word ${first}`,
    text: `${first} ${newWord()}.`,
  });
  await openReader(page, bookId);

  // Lute's default is ArrowRight.
  await page.keyboard.press("ArrowRight");
  await expect(word(page, first)).toHaveClass(/\bmarked\b/);
  await expect(page.getByPlaceholder("Term", { exact: true })).toHaveValue(
    first
  );
});

test("after a term is deleted in the reader, its word opens a new term", async ({
  page,
  request,
}) => {
  const target = newWord();
  const bookId = await createBook(request, {
    title: `Delete ${target}`,
    text: `${target} ${newWord()}.`,
  });
  await openReader(page, bookId);

  await word(page, target).click();
  await page.getByPlaceholder("Translation").fill("to be deleted");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(word(page, target)).toHaveAttribute("data-status", "1");

  await word(page, target).click();
  await expect(page.getByPlaceholder("Translation")).toHaveValue(
    "to be deleted"
  );
  await page.getByRole("button", { name: "Delete" }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Delete" })
    .click();
  await expect(page.getByText("Term deleted")).toBeVisible();

  // The page was updated from POST .../open, which saved the word again.
  await expect(word(page, target)).toHaveAttribute("data-status", "0");
  await expect(word(page, target)).toHaveAttribute("data-word-id", /^\d+$/);
  await word(page, target).click();
  await expect(page.getByPlaceholder("Term", { exact: true })).toHaveValue(
    target
  );
  await expect(page.getByPlaceholder("Translation")).toHaveValue("");
});

test("the page's terms open in a table, a row per term", async ({
  page,
  request,
}) => {
  const words = [newWord(), newWord(), newWord()];
  const bookId = await createBook(request, {
    title: `Page terms ${words[0]}`,
    text: `${words.join(" ")}. ${words[0]} ${words[1]}.`,
  });
  await openReader(page, bookId);
  const termIds = await page
    .locator(".textitem[data-word-id]")
    .evaluateAll((items) =>
      items.map((item) => item.getAttribute("data-word-id"))
    );

  const listed = page.waitForResponse((r) => {
    const url = new URL(r.url());
    return url.pathname === "/api/v1/terms" && url.searchParams.has("ids");
  });
  await page.locator("button:has(svg.tabler-icon-brackets-contain)").click();
  const list = await (await listed).json();
  expect(list.filteredCount).toBe(new Set(termIds).size);
  for (const text of words) {
    await expect(
      page.locator(".mantine-Drawer-body tbody tr", { hasText: text })
    ).toHaveCount(1);
  }
});
