import { expect, test, type APIRequestContext } from "@playwright/test";
import { allowApiError, failOnAppErrors, languageId, newWord } from "./helpers";

failOnAppErrors();

async function termTags(request: APIRequestContext, termId: number) {
  const response = await request.get(`/api/v1/terms/${termId}`);
  expect(response.ok()).toBe(true);
  return ((await response.json()) as { tags: string[] }).tags;
}

test("create, rename and delete a term tag", async ({ page, request }) => {
  const [name, renamed] = [newWord(), newWord()];
  const dialog = page.getByRole("dialog");
  const row = (text: string) => page.locator("tbody tr", { hasText: text });

  await page.goto("/terms/tags");
  await page.getByRole("button", { name: "New" }).click();
  await dialog.getByLabel("Name").fill(name);
  await dialog.getByLabel("Comment").fill("made in a test");
  await dialog.getByRole("button", { name: "Save" }).click();
  await expect(dialog).toBeHidden();
  await expect(row(name)).toContainText("made in a test");

  const created = await request.post("/api/v1/terms", {
    data: {
      languageId: await languageId(request, "English"),
      text: newWord(),
      tags: [name],
    },
  });
  expect(created.status()).toBe(201);
  const term: { id: number } = await created.json();

  await page.reload();
  await row(name)
    .getByRole("button", { name: `Edit ${name}` })
    .click();
  await expect(dialog.getByLabel("Name")).toHaveValue(name);
  await dialog.getByLabel("Name").fill(renamed);
  await dialog.getByRole("button", { name: "Save" }).click();
  await expect(dialog).toBeHidden();
  await expect(row(renamed)).toBeVisible();
  expect(await termTags(request, term.id)).toEqual([renamed]);

  await row(renamed)
    .getByRole("button", { name: `Delete ${renamed}` })
    .click();
  await expect(dialog).toContainText("It's removed from 1 term.");
  await dialog.getByRole("button", { name: "Delete" }).click();
  await expect(row(renamed)).toHaveCount(0);
  expect(await termTags(request, term.id)).toEqual([]);
});

test("a tag's name must be free", async ({ page, request }) => {
  const name = newWord();
  const created = await request.post("/api/v1/terms/tags", {
    data: { text: name },
  });
  expect(created.status()).toBe(201);
  allowApiError("POST", "/api/v1/terms/tags", 409);

  await page.goto("/terms/tags");
  await page.getByRole("button", { name: "New" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Name").fill(name);
  await dialog.getByRole("button", { name: "Save" }).click();
  await expect(
    dialog.getByText("A tag with this name already exists")
  ).toBeVisible();
});
