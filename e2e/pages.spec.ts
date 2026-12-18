import {
  expect,
  test,
  type APIRequestContext,
  type Page,
} from "@playwright/test";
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

async function editPage(page: Page, bookId: number, pageNum: number) {
  await openReader(page, bookId, pageNum);
  await page.getByRole("button", { name: "Edit page" }).click();
  await expect(page.getByLabel(`Text of page ${pageNum}`)).toBeVisible();
}

async function getBook(request: APIRequestContext, bookId: number) {
  const response = await request.get(`/api/v1/books/${bookId}`);
  expect(response.ok()).toBe(true);
  return (await response.json()) as { pageCount: number };
}

async function pageText(
  request: APIRequestContext,
  bookId: number,
  pageNum: number
) {
  const response = await request.get(
    `/api/v1/books/${bookId}/pages/${pageNum}`
  );
  expect(response.ok()).toBe(true);
  return ((await response.json()) as { text: string }).text;
}

test("edit a page's text", async ({ page, request }) => {
  const bookId = await createBook(request, {
    title: `Edit ${newWord()}`,
    text: `${newWord()} one.\n---\n${newWord()} two.`,
  });
  const text = `${newWord()} ${newWord()}.`;

  await editPage(page, bookId, 2);
  await page.getByLabel("Text of page 2").fill(text);
  await page.getByRole("button", { name: "Save" }).click();

  await expect(word(page, text.split(" ")[0])).toBeVisible();
  await expect(page.getByLabel("Text of page 2")).toBeHidden();
  expect(await pageText(request, bookId, 2)).toBe(text);
  // The reader opened the page, so its new words are saved terms.
  await expect(word(page, text.split(" ")[0])).toHaveAttribute(
    "data-status",
    "0"
  );
});

test("add a page before and after a page", async ({ page, request }) => {
  const first = `${newWord()} one.`;
  const bookId = await createBook(request, {
    title: `Add ${newWord()}`,
    text: first,
  });
  const after = `${newWord()} after.`;
  const before = `${newWord()} before.`;

  await editPage(page, bookId, 1);
  await page.getByRole("button", { name: "Add page after" }).click();
  await page.getByLabel("Text of the new page after page 1").fill(after);
  await page.getByRole("button", { name: "Add page", exact: true }).click();
  await page.waitForURL(`**/books/${bookId}/pages/2`);
  await expect(word(page, after.split(" ")[0])).toBeVisible();
  expect((await getBook(request, bookId)).pageCount).toBe(2);

  await page.getByRole("button", { name: "Edit page" }).click();
  await page.getByRole("button", { name: "Add page before" }).click();
  await page.getByLabel("Text of the new page before page 2").fill(before);
  await page.getByRole("button", { name: "Add page", exact: true }).click();
  await expect(word(page, before.split(" ")[0])).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`/books/${bookId}/pages/2$`));

  expect(
    await Promise.all([1, 2, 3].map((n) => pageText(request, bookId, n)))
  ).toEqual([first, before, after]);
});

test("cancel adding a page", async ({ page, request }) => {
  const text = `${newWord()} one.`;
  const bookId = await createBook(request, {
    title: `Cancel ${newWord()}`,
    text,
  });

  await editPage(page, bookId, 1);
  await page.getByRole("button", { name: "Add page after" }).click();
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(page.getByLabel("Text of page 1")).toHaveValue(text);
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(word(page, text.split(" ")[0])).toBeVisible();
  expect((await getBook(request, bookId)).pageCount).toBe(1);
});

test("a page needs text", async ({ page, request }) => {
  const text = `${newWord()} one.`;
  const bookId = await createBook(request, {
    title: `Blank ${newWord()}`,
    text,
  });

  await editPage(page, bookId, 1);
  await page.getByLabel("Text of page 1").fill("  ");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("A page needs text")).toBeVisible();
  expect(await pageText(request, bookId, 1)).toBe(text);
});

test("delete the last page", async ({ page, request }) => {
  const first = `${newWord()} one.`;
  const bookId = await createBook(request, {
    title: `Delete ${newWord()}`,
    text: `${first}\n---\n${newWord()} two.`,
  });

  await editPage(page, bookId, 2);
  await page.getByRole("button", { name: "Delete this page" }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Delete" })
    .click();

  await page.waitForURL(`**/books/${bookId}/pages/1`);
  await expect(word(page, first.split(" ")[0])).toBeVisible();
  expect((await getBook(request, bookId)).pageCount).toBe(1);
});

test("a book's only page can't be deleted", async ({ page, request }) => {
  const bookId = await createBook(request, {
    title: `Only ${newWord()}`,
    text: `${newWord()} one.`,
  });

  await editPage(page, bookId, 1);
  const deleteButton = page.getByRole("button", { name: "Delete this page" });
  await expect(deleteButton).toBeDisabled();
  await deleteButton.hover();
  await expect(page.getByText("A book needs at least one page")).toBeVisible();
});
