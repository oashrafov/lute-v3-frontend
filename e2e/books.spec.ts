import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { expect, test, type Page } from "@playwright/test";
import {
  createBook,
  failOnAppErrors,
  languageId,
  newWord,
  silentWav,
  word,
} from "./helpers";

failOnAppErrors();

test("create a book from a URL, with audio and tags, and read it", async ({
  page,
  request,
}) => {
  const title = `Imported ${newWord()}`;
  const firstWord = newWord();
  // A web page for Lute to import.
  const site = createServer((_request, response) => {
    response.writeHead(200, { "Content-Type": "text/html" });
    response.end(
      `<html><head><title>${title}</title></head>` +
        `<body><p>${firstWord} ${newWord()} ${newWord()}.</p></body></html>`
    );
  });
  await new Promise<void>((resolve) => site.listen(0, "127.0.0.1", resolve));
  const url = `http://127.0.0.1:${(site.address() as AddressInfo).port}/article`;

  try {
    await page.goto("/create-book");
    await page.getByPlaceholder("Select book language").click();
    await page.getByRole("option", { name: "English", exact: true }).click();
    await page.getByRole("button", { name: "Next" }).click();

    await page.locator("svg.tabler-icon-world-www").first().click();
    await page.getByLabel("Import from URL").fill(url);
    await page.getByRole("button", { name: "Import" }).click();
    await expect(page.locator("textarea").first()).toHaveValue(
      new RegExp(firstWord)
    );
    await expect(page.getByLabel("Title")).toHaveValue(title);
    await page.getByRole("button", { name: "Next" }).click();

    // The import kept the rest of the form.
    await expect(page.getByLabel("Words per page")).toHaveValue("250");
    await expect(page.getByLabel("Source URL")).toHaveValue(url);
    await page
      .locator('input[type="file"]')
      .last()
      .setInputFiles({
        name: "clip.wav",
        mimeType: "audio/wav",
        buffer: silentWav(3),
      });
    await page.getByRole("combobox", { name: "Tags" }).fill("e2e");
    await page.getByRole("combobox", { name: "Tags" }).press("Enter");
    await page.getByRole("button", { name: "Review" }).click();

    const created = page.waitForResponse(
      (r) =>
        r.url().endsWith("/api/v1/books") && r.request().method() === "POST"
    );
    await page.getByRole("button", { name: "Create" }).click();
    const createdResponse = await created;
    expect(createdResponse.status()).toBe(201);
    const { id }: { id: number } = await createdResponse.json();

    const book = await (await request.get(`/api/v1/books/${id}`)).json();
    expect(book).toMatchObject({ title, sourceUri: url, tags: ["e2e"] });

    await page.getByRole("link", { name: "Go to book" }).click();
    await page.waitForURL(`**/books/${id}/pages/1`);
    await expect(word(page, firstWord)).toBeVisible();
    // The audio, never played before, loads: the player shows its length.
    await expect(page.getByText("00:03.0")).toBeVisible();
    await expect(page.getByText("Media file not found")).toHaveCount(0);
  } finally {
    site.close();
  }
});

test("edit a book's source, tags and audio", async ({ page, request }) => {
  const title = `Edited ${newWord()}`;
  const bookId = await createBook(request, { title, text: `${newWord()}.` });
  const dialog = page.getByRole("dialog");
  const audioClearButton = dialog.locator(
    ".mantine-FileInput-root .mantine-InputClearButton-root"
  );
  async function openEditForm() {
    await page
      .locator("tbody tr", { hasText: title })
      .locator("button:has(svg.tabler-icon-dots)")
      .click();
    await page.getByRole("menuitem", { name: "Edit" }).click();
  }
  async function savedBook() {
    return (await request.get(`/api/v1/books/${bookId}`)).json();
  }

  await page.goto("/");
  await page.getByPlaceholder("Search").fill(title);
  await openEditForm();
  await dialog.getByLabel("Source URL").fill("https://example.com/source");
  await dialog.getByRole("combobox", { name: "Tags" }).fill("edited");
  await dialog.getByRole("combobox", { name: "Tags" }).press("Enter");
  // Closes the tag suggestions, which cover the Save button.
  await dialog.getByLabel("Source URL").click();
  await dialog.locator('input[type="file"]').setInputFiles({
    name: "clip.wav",
    mimeType: "audio/wav",
    buffer: silentWav(3),
  });
  await dialog.getByRole("button", { name: "Save" }).click();
  await expect(dialog).toBeHidden();
  const edited = await savedBook();
  expect(edited).toMatchObject({
    sourceUri: "https://example.com/source",
    tags: ["edited"],
  });
  expect(edited.audio).not.toBeNull();

  // The form shows what was saved, and removes the audio.
  await openEditForm();
  await expect(dialog.getByLabel("Source URL")).toHaveValue(
    "https://example.com/source"
  );
  await audioClearButton.click();
  await dialog.getByRole("button", { name: "Save" }).click();
  await expect(dialog).toBeHidden();
  expect((await savedBook()).audio).toBeNull();
});

test("export a book's unknown terms", async ({ page, request }) => {
  const [known, unknown] = [newWord(), newWord()];
  const title = `Unknown terms ${known}`;
  await createBook(request, { title, text: `${known} ${unknown}.` });
  const created = await request.post("/api/v1/terms", {
    data: { languageId: await languageId(request, "English"), text: known },
  });
  expect(created.status()).toBe(201);

  await page.goto("/");
  await page.getByPlaceholder("Search").fill(title);
  await page
    .locator("tbody tr", { hasText: title })
    .locator("button:has(svg.tabler-icon-dots)")
    .click();
  const downloaded = page.waitForEvent("download");
  await page.getByRole("menuitem", { name: "Export unknown terms" }).click();
  const download = await downloaded;

  expect(download.suggestedFilename()).toBe("unknown_terms.txt");
  const exported = readFileSync(await download.path(), "utf-8").split("\n");
  expect(exported).toContain(unknown);
  expect(exported).not.toContain(known);
});

test("an .m4b audiobook can be added to a book", async ({ page, request }) => {
  const title = `Audiobook ${newWord()}`;
  const bookId = await createBook(request, { title, text: `${newWord()}.` });
  const dialog = page.getByRole("dialog");

  await page.goto("/");
  await page.getByPlaceholder("Search").fill(title);
  await page
    .locator("tbody tr", { hasText: title })
    .locator("button:has(svg.tabler-icon-dots)")
    .click();
  await page.getByRole("menuitem", { name: "Edit" }).click();
  // Browsers report different MIME types for .m4b files; the extension counts.
  await dialog.locator('input[type="file"]').setInputFiles({
    name: "book.m4b",
    mimeType: "audio/x-m4b",
    buffer: silentWav(1),
  });
  await dialog.getByRole("button", { name: "Save" }).click();
  await expect(dialog).toBeHidden();

  const book = await (await request.get(`/api/v1/books/${bookId}`)).json();
  expect(book.audio.filename).toMatch(/\.m4b$/);
});

test("a pinned book stays at the top, also after a reload or its delete", async ({
  page,
  request,
}) => {
  const title = `Pinned ${newWord()}`;
  const bookId = await createBook(request, { title, text: `${newWord()}.` });
  const rows = page.locator("tbody tr");

  await page.goto("/");
  await page.getByPlaceholder("Search").fill(title);
  await expect(rows).toHaveCount(1);
  await rows.first().locator("button:has(svg.tabler-icon-pin)").click();
  await page.getByPlaceholder("Search").fill("");
  await expect.poll(() => rows.count()).toBeGreaterThan(1);
  await expect(rows.first()).toContainText(title);

  await page.reload();
  await expect(rows.first()).toContainText(title);

  // The pinned id stays saved, for a book that no longer exists.
  expect((await request.delete(`/api/v1/books/${bookId}`)).ok()).toBe(true);
  await page.reload();
  await expect(rows.first()).toBeVisible();
  await expect(page.getByText(title)).toHaveCount(0);
});

test("the word count filter modes become min and max", async ({ page }) => {
  const header = page.locator("th", { hasText: /word count/i });
  const filter = page.getByPlaceholder("Filter by WORD COUNT");

  /** The word count range of the book list that `action` requests. */
  async function requestedRange(action: () => Promise<void>) {
    const listed = page.waitForRequest((r) => {
      const url = new URL(r.url());
      return url.pathname === "/api/v1/books" && url.searchParams.has("shelf");
    });
    await action();
    const url = new URL((await listed).url());
    return [
      url.searchParams.get("wordCountMin"),
      url.searchParams.get("wordCountMax"),
    ];
  }
  async function setMode(mode: string) {
    await header.getByRole("button", { name: /filter mode/i }).click();
    await page.locator(`[role=menuitem][value="${mode}"]`).click();
  }

  await page.goto("/");
  await expect(page.locator("tbody tr").first()).toBeVisible();
  // Greater than is the default.
  expect(await requestedRange(() => filter.fill("100"))).toEqual(["101", null]);
  expect(await requestedRange(() => setMode("lessThan"))).toEqual([null, "99"]);
  expect(await requestedRange(() => setMode("equals"))).toEqual(["100", "100"]);
});

test("loading sample books, even slowly, shows them in the table", async ({
  page,
}) => {
  // A slow load, as for a big sample on a big database: the request is held
  // well past the popover's close.
  await page.route("**/api/v1/languages", async (route) => {
    if (route.request().method() === "POST") {
      await new Promise((resolve) => setTimeout(resolve, 2_000));
    }
    await route.continue();
  });

  await page.goto("/");
  await page
    .locator("button:has(svg.tabler-icon-chevron-down)")
    .first()
    .click();
  await page.getByPlaceholder("e.g Arabic").fill("Italian");
  await page.getByRole("option", { name: "Italian", exact: true }).click();
  await page
    .locator(".mantine-Popover-dropdown button:has(svg.tabler-icon-check)")
    .click();

  await expect(
    page.getByText('Sample book(s) for "Italian" added')
  ).toBeVisible({ timeout: 30_000 });
  await expectOnlyLanguage(page, "Italian");
});

/** The table is filtered to the language, and shows books. */
async function expectOnlyLanguage(page: Page, language: string) {
  const rows = page.locator("tbody tr");
  await expect(rows.first()).toContainText(language);
  for (const text of await rows.allInnerTexts()) {
    expect(text).toContain(language);
  }
}
