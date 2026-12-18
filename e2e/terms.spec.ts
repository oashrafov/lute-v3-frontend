import { readFileSync } from "node:fs";
import {
  expect,
  test,
  type APIRequestContext,
  type Page,
} from "@playwright/test";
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

const LOGO_PNG = "public/images/logo.png";

async function createTerm(request: APIRequestContext) {
  const created = await request.post("/api/v1/terms", {
    data: { languageId: await languageId(request, "English"), text: newWord() },
  });
  expect(created.status()).toBe(201);
  return ((await created.json()) as { id: number }).id;
}

async function savedImage(request: APIRequestContext, termId: number) {
  const response = await request.get(`/api/v1/terms/${termId}`);
  return (await response.json()) as {
    image: string | null;
    imageUrl: string | null;
  };
}

async function openImagesTab(page: Page, termId: number) {
  await page.goto(`/terms/${termId}`);
  await page.getByRole("tab", { name: "Images" }).click();
}

test("pick a found image for a term", async ({ page, request }) => {
  const termId = await createTerm(request);
  // Served by the app, so Lute can fetch it like an image on the web.
  await page.route("**/api/v1/userimages/search**", (route) =>
    route.fulfill({
      json: [{ url: "http://localhost:5175/images/logo.png" }],
    })
  );

  await openImagesTab(page, termId);
  const imported = page.waitForResponse(
    (r) => r.url().endsWith("/import") && r.request().method() === "POST"
  );
  await page.getByRole("button", { name: "Use image 1" }).click();
  expect((await imported).status()).toBe(201);
  await expect(
    page.getByRole("button", { name: "Remove the image" })
  ).toBeVisible();
  await page.getByRole("button", { name: "Save" }).click();

  await expect
    .poll(async () => (await savedImage(request, termId)).image)
    .toMatch(/\.png$/);
  const { imageUrl } = await savedImage(request, termId);
  const served = await request.get(imageUrl!);
  expect(served.headers()["content-type"]).toBe("image/png");
  expect(await served.body()).toEqual(readFileSync(LOGO_PNG));
});

test("upload an image for a term, then remove it", async ({
  page,
  request,
}) => {
  const termId = await createTerm(request);
  await page.route("**/api/v1/userimages/search**", (route) =>
    route.fulfill({ json: [] })
  );

  await openImagesTab(page, termId);
  await expect(page.getByText(/No images found/)).toBeVisible();
  await page.locator('input[type="file"][accept*="image/png"]').setInputFiles({
    name: "logo.png",
    mimeType: "image/png",
    buffer: readFileSync(LOGO_PNG),
  });
  await expect(
    page.getByRole("button", { name: "Remove the image" })
  ).toBeVisible();
  await page.getByRole("button", { name: "Save" }).click();
  await expect
    .poll(async () => (await savedImage(request, termId)).image)
    .toMatch(/\.png$/);

  await page.reload();
  await page.getByRole("button", { name: "Remove the image" }).click();
  await page.getByRole("button", { name: "Save" }).click();
  await expect
    .poll(async () => (await savedImage(request, termId)).image)
    .toBeNull();
});

test("paste an image for a term", async ({ page, request }) => {
  const termId = await createTerm(request);
  await page.route("**/api/v1/userimages/search**", (route) =>
    route.fulfill({ json: [] })
  );

  await openImagesTab(page, termId);
  const pasteTarget = page.getByLabel(/paste one here/);
  await pasteTarget.evaluate(
    (target, bytes) => {
      const data = new DataTransfer();
      data.items.add(
        new File([new Uint8Array(bytes)], "pasted.png", { type: "image/png" })
      );
      target.dispatchEvent(
        new ClipboardEvent("paste", { clipboardData: data, bubbles: true })
      );
    },
    [...readFileSync(LOGO_PNG)]
  );
  await expect(
    page.getByRole("button", { name: "Remove the image" })
  ).toBeVisible();
  await page.getByRole("button", { name: "Save" }).click();
  await expect
    .poll(async () => (await savedImage(request, termId)).image)
    .toMatch(/\.png$/);
});

test("delete the selected terms", async ({ page, request }) => {
  const prefix = newWord();
  const termIds = await Promise.all(
    ["a", "b"].map(async (suffix) => {
      const created = await request.post("/api/v1/terms", {
        data: {
          languageId: await languageId(request, "English"),
          text: `${prefix}${suffix}`,
        },
      });
      expect(created.status()).toBe(201);
      return ((await created.json()) as { id: number }).id;
    })
  );

  await page.goto("/terms");
  await page.getByPlaceholder("Search").fill(prefix);
  const rows = page.locator("tbody tr", { hasText: prefix });
  await expect(rows).toHaveCount(2);
  for (const row of await rows.all()) {
    await row.getByRole("checkbox", { name: "Select row" }).check();
  }
  await page.getByRole("button", { name: "Actions" }).click();
  await page.getByRole("menuitem", { name: "Delete selected" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Delete the 2 selected terms?");
  await dialog.getByRole("button", { name: "Delete" }).click();

  await expect(page.getByText("Terms deleted")).toBeVisible();
  await expect(rows).toHaveCount(0);
  for (const termId of termIds) {
    expect((await request.get(`/api/v1/terms/${termId}`)).status()).toBe(404);
  }
});
