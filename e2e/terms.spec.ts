import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import { allowApiError, failOnAppErrors, languageId, newWord } from "./helpers";

failOnAppErrors();

test("create, find, edit and delete a term with a / in it", async ({
  page,
  request,
}) => {
  const text = `${newWord()}/${newWord()}`;

  await page.goto("/terms/create-new");
  await page.getByText("English", { exact: true }).first().click();
  // A new term starts at its text.
  await expect(page.getByPlaceholder("Term", { exact: true })).toBeFocused();
  await page.getByPlaceholder("Term", { exact: true }).fill(text);
  await page.getByPlaceholder("Translation").fill("first translation");
  const created = page.waitForResponse(
    (r) => r.url().endsWith("/api/v1/terms") && r.request().method() === "POST"
  );
  await page.getByRole("button", { name: "Save" }).click();
  const createdResponse = await created;
  expect(createdResponse.status()).toBe(201);
  const term: { id: number } = await createdResponse.json();

  await page.goto("/terms");
  await page.getByPlaceholder("Search").fill(text);
  const row = page.locator("tbody tr", { hasText: text });
  await expect(row).toContainText("first translation");

  await row.getByRole("link", { name: text }).click();
  await page.waitForURL(`**/terms/${term.id}`);
  await expect(page.getByPlaceholder("Translation")).toHaveValue(
    "first translation"
  );
  await page.getByPlaceholder("Translation").fill("second translation");
  const saved = page.waitForResponse(
    (r) =>
      r.url().endsWith(`/api/v1/terms/${term.id}`) &&
      r.request().method() === "PATCH"
  );
  await page.getByRole("button", { name: "Save" }).click();
  expect((await saved).ok()).toBe(true);

  // Leave right after the save: the table shows the change without a reload,
  // and the edit page shows the saved values when opened again.
  await page.goBack();
  await expect(row).toContainText("second translation");
  await row.getByRole("link", { name: text }).click();
  await expect(page.getByPlaceholder("Translation")).toHaveValue(
    "second translation"
  );

  await page.getByRole("button", { name: "Delete" }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Delete" })
    .click();
  await page.waitForURL(/\/terms$/);
  await expect(page.getByText("Term deleted")).toBeVisible();
  expect((await request.get(`/api/v1/terms/${term.id}`)).status()).toBe(404);
});

test("export the terms as CSV", async ({ page, request }) => {
  const text = newWord();
  const created = await request.post("/api/v1/terms", {
    data: {
      languageId: await languageId(request, "English"),
      text,
      translation: "exported translation",
    },
  });
  expect(created.status()).toBe(201);

  await page.goto("/terms");
  await page.getByRole("button", { name: "Actions" }).click();
  const downloaded = page.waitForEvent("download");
  await page.getByRole("menuitem", { name: "All" }).click();
  const download = await downloaded;
  expect(download.suggestedFilename()).toMatch(/\.csv$/);
  const csv = readFileSync(await download.path(), "utf8");
  expect(csv).toContain(text);
  expect(csv).toContain("exported translation");
});

async function openTermImport(page: Page) {
  await page.goto("/terms");
  await page.getByRole("button", { name: "Actions" }).click();
  await page.getByRole("menuitem", { name: "Import terms (CSV)" }).click();
}

function csvFile(content: string) {
  return {
    name: "terms.csv",
    mimeType: "text/csv",
    buffer: Buffer.from(content),
  };
}

test("import terms from a CSV file", async ({ page }) => {
  const text = newWord();

  await openTermImport(page);
  await page
    .getByRole("dialog")
    .locator('input[type="file"]')
    .setInputFiles(
      csvFile(`language,term,translation\nEnglish,${text},imported\n`)
    );
  await page.getByRole("button", { name: "Import" }).click();
  await expect(
    page.getByText("Imported 1, updated 0, skipped 0")
  ).toBeVisible();
  await expect(page.getByRole("dialog")).toBeHidden();

  await page.getByPlaceholder("Search").fill(text);
  await expect(page.locator("tbody tr", { hasText: text })).toContainText(
    "imported"
  );
});

test("a CSV file Lute can't import shows why", async ({ page }) => {
  allowApiError("POST", "/api/v1/terms/import", 422);

  await openTermImport(page);
  await page
    .getByRole("dialog")
    .locator('input[type="file"]')
    .setInputFiles(csvFile(`language,term\nKlingon,${newWord()}\n`));
  await page.getByRole("button", { name: "Import" }).click();
  await expect(page.getByText("Unknown language 'Klingon'")).toBeVisible();
  await expect(page.getByRole("dialog")).toBeVisible();
});

test("the import needs a file, and creates or updates", async ({ page }) => {
  await openTermImport(page);
  await page.getByLabel("Create new terms").uncheck();
  await page.getByRole("button", { name: "Import" }).click();
  await expect(page.getByText("Choose a CSV file")).toBeVisible();
  await expect(
    page.getByText("Create new terms, update existing terms, or both")
  ).toBeVisible();
});
