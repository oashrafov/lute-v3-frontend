import { expect, test } from "@playwright/test";
import {
  createBook,
  failOnAppErrors,
  newWord,
  openReader,
  word,
} from "./helpers";

failOnAppErrors();

test("mark the rest as known, then mark the page read and go to the next", async ({
  page,
  request,
}) => {
  // Three pages of three words: Lute breaks pages at "---" lines.
  const paragraphs = [0, 1, 2].map(() => [newWord(), newWord(), newWord()]);
  const bookId = await createBook(request, {
    title: `Pages ${paragraphs[0][0]}`,
    text: paragraphs.map((words) => `${words.join(" ")}.`).join("\n---\n"),
  });
  const book = await (await request.get(`/api/v1/books/${bookId}`)).json();
  expect(book.pageCount).toBe(3);

  await openReader(page, bookId, 1);
  await page
    .locator("button:has(svg.tabler-icon-rosette-discount-check-filled)")
    .click();
  await expect(page.locator('.textitem[data-status="0"]')).toHaveCount(0);
  await expect(page.locator('.textitem[data-status="99"]')).toHaveCount(3);

  const markedRead = page.waitForResponse((r) =>
    r.url().endsWith(`/api/v1/books/${bookId}/pages/1/read`)
  );
  // On page 2, the page after it is prefetched.
  const prefetched = page.waitForResponse(
    (r) =>
      r.url().endsWith(`/api/v1/books/${bookId}/pages/3`) &&
      r.request().method() === "GET"
  );
  await page
    .locator("button:has(svg.tabler-icon-square-rounded-chevron-right-filled)")
    .last()
    .click();
  expect((await markedRead).ok()).toBe(true);
  await page.waitForURL(`**/books/${bookId}/pages/2`);
  await expect(word(page, paragraphs[1][0])).toBeVisible();
  expect((await prefetched).ok()).toBe(true);

  await expect
    .poll(async () => {
      const response = await request.get(`/api/v1/books/${bookId}`);
      return (await response.json()).currentPage;
    })
    .toBe(2);
});

test("the term picked on a page is cleared on the next page", async ({
  page,
  request,
}) => {
  const [first, second] = [newWord(), newWord()];
  const bookId = await createBook(request, {
    title: `Page change ${first}`,
    text: `${first} ${newWord()}.\n---\n${second} ${newWord()}.`,
  });
  const termField = page.getByPlaceholder("Term", { exact: true });

  await openReader(page, bookId, 1);
  await word(page, first).click();
  await expect(termField).toHaveValue(first);

  // Next page, without marking this one read.
  await page
    .locator("button:has(svg.tabler-icon-square-rounded-chevron-right-filled)")
    .first()
    .click();
  await page.waitForURL(`**/books/${bookId}/pages/2`);
  await expect(word(page, second)).toBeVisible();
  await expect(termField).toBeHidden();
  await expect(page.locator(".textitem.marked")).toHaveCount(0);

  // The cursor starts again from the page's first word.
  await page.mouse.move(0, 0);
  await page.keyboard.press("ArrowRight");
  await expect(word(page, second)).toHaveClass(/\bmarked\b/);
});
