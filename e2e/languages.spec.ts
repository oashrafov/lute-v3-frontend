import { expect, test, type APIRequestContext } from "@playwright/test";
import { failOnAppErrors, newWord } from "./helpers";

interface Language {
  id: number;
  name: string;
  wordCharacters: string;
}

async function firstPreset(request: APIRequestContext) {
  const response = await request.get("/api/v1/languages/presets");
  expect(response.ok()).toBe(true);
  const presets: string[] = await response.json();
  expect(presets.length).toBeGreaterThan(0);
  return presets[0];
}

async function findLanguage(request: APIRequestContext, name: string) {
  const response = await request.get("/api/v1/languages");
  const languages: Language[] = await response.json();
  return languages.find((l) => l.name === name);
}

async function getLanguage(request: APIRequestContext, id: number) {
  const response = await request.get(`/api/v1/languages/${id}`);
  expect(response.ok()).toBe(true);
  return (await response.json()) as Language;
}

test.describe("without errors", () => {
  failOnAppErrors();

  test("a language is added from a preset, changed and deleted", async ({
    page,
    request,
  }) => {
    const preset = await firstPreset(request);
    const name = `E2E ${newWord()}`;
    await page.goto(`/languages?langName=${encodeURIComponent(preset)}`);
    const nameInput = page.getByLabel("Name", { exact: true });
    await expect(nameInput).toHaveValue(preset);
    await nameInput.fill(name);
    await page.getByRole("button", { name: "Add language" }).click();
    await expect(page.getByText("Language added")).toBeVisible();
    // The notification covers the form's buttons until it closes, which it
    // doesn't while the pointer is on it.
    await page.mouse.move(0, 0);
    await expect(page.getByText("Language added")).toBeHidden();

    const added = await findLanguage(request, name);
    expect(added).toBeDefined();
    await expect(page).toHaveURL(new RegExp(`langId=${added!.id}`));

    const wordChars = page.getByLabel("Word characters");
    await wordChars.fill("a-zäöü");
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByText("Language saved")).toBeVisible();
    await page.mouse.move(0, 0);
    await expect(page.getByText("Language saved")).toBeHidden();
    expect((await getLanguage(request, added!.id)).wordCharacters).toBe(
      "a-zäöü"
    );

    await page
      .getByRole("button", { name: "Delete selected language" })
      .click();
    await page.getByRole("button", { name: "Delete", exact: true }).click();
    await expect(page.getByText("Language deleted")).toBeVisible();
    await expect(page).not.toHaveURL(/langId=/);
    expect(await findLanguage(request, name)).toBeUndefined();
  });

  test("the form asks for active dictionaries", async ({ page }) => {
    await page.goto("/languages");
    await page.getByLabel("Name", { exact: true }).fill(`E2E ${newWord()}`);
    await page.getByRole("button", { name: "Add language" }).click();
    await expect(
      page.getByText("Add an active dictionary for terms")
    ).toBeVisible();
  });
});

test("an error from the api shows on its field", async ({ page, request }) => {
  const preset = await firstPreset(request);
  await page.goto(`/languages?langName=${encodeURIComponent(preset)}`);
  await page.getByLabel("Name", { exact: true }).fill(`E2E ${newWord()}`);
  await page.getByLabel("Word characters").fill("a-z\\");
  await page.getByRole("button", { name: "Add language" }).click();

  await expect(page.getByLabel("Word characters")).toHaveAttribute(
    "aria-invalid",
    "true"
  );
  await expect(
    page.getByText(/Not usable in a regular expression/)
  ).toBeVisible();
  await expect(page.getByText("Language added")).toHaveCount(0);
});
