import {
  expect,
  test,
  type APIRequestContext,
  type Page,
} from "@playwright/test";
import {
  createBook,
  failOnAppErrors,
  languageId,
  newWord,
  openReader,
  word,
} from "./helpers";

failOnAppErrors();

const ANKICONNECT_URL = "http://127.0.0.1:8765";

interface AnkiAction {
  action: string;
  version?: number;
  params?: { actions?: AnkiAction[] } & Record<string, unknown>;
}

/**
 * Answers AnkiConnect's requests like an Anki with a "Lute" deck and a
 * "Basic" note type, and returns the notes it was asked to add.
 */
async function fakeAnki(page: Page) {
  const added: { fields: Record<string, string>; deckName: string }[] = [];
  function answer(action: AnkiAction): unknown {
    switch (action.action) {
      case "deckNames":
        return ["Lute"];
      case "modelNames":
        return ["Basic"];
      case "modelFieldNames":
        return ["Front", "Back"];
      case "addNote": {
        const note = action.params?.note as (typeof added)[number];
        added.push(note);
        return added.length;
      }
      default:
        return null;
    }
  }
  await page.route(`${ANKICONNECT_URL}/**`, async (route) => {
    const request = route.request().postDataJSON() as AnkiAction;
    const result =
      request.action === "multi"
        ? (request.params?.actions ?? []).map((a) => ({
            result: answer(a),
            error: null,
          }))
        : answer(request);
    await route.fulfill({
      json: { result, error: null },
      headers: { "Access-Control-Allow-Origin": "*" },
    });
  });
  return added;
}

async function setAnkiconnect(request: APIRequestContext, on: boolean) {
  const response = await request.patch("/api/v1/settings", {
    data: { useAnkiconnect: on, ankiconnectUrl: ANKICONNECT_URL },
  });
  expect(response.ok()).toBe(true);
}

test.beforeEach(async ({ request }) => setAnkiconnect(request, true));

test.afterEach(async ({ request }) => {
  await setAnkiconnect(request, false);
  const specs: { id: number }[] = await (
    await request.get("/api/v1/anki/specs")
  ).json();
  for (const spec of specs) {
    await request.delete(`/api/v1/anki/specs/${spec.id}`);
  }
});

test("an export makes Anki notes of the selected terms", async ({
  page,
  request,
}) => {
  const added = await fakeAnki(page);

  await page.goto("/settings/anki");
  await page.getByRole("button", { name: "New export" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Name").fill("Vocabulary");
  await dialog.getByRole("combobox", { name: "Deck" }).click();
  await page.getByRole("option", { name: "Lute" }).click();
  await dialog.getByRole("combobox", { name: "Note type" }).click();
  await page.getByRole("option", { name: "Basic" }).click();
  // A row for each field of the note type.
  await dialog
    .getByRole("textbox", { name: "Value of the note field Front" })
    .fill("{ term }");
  await dialog
    .getByRole("textbox", { name: "Value of the note field Back" })
    .fill("{ translation }");
  await dialog.getByRole("button", { name: "Save" }).click();
  await expect(dialog).toBeHidden();
  await expect(
    page.getByRole("cell", { name: "Vocabulary", exact: true })
  ).toBeVisible();

  const text = newWord();
  const created = await request.post("/api/v1/terms", {
    data: {
      languageId: await languageId(request, "English"),
      text,
      translation: "a test word",
    },
  });
  expect(created.status()).toBe(201);

  await page.goto("/terms");
  await page.getByPlaceholder("Search").fill(text);
  const row = page.locator("tbody tr", { hasText: text });
  await row.getByRole("checkbox", { name: "Select row" }).check();
  await page.getByRole("button", { name: "Actions" }).click();
  await page.getByRole("menuitem", { name: "Create Anki cards" }).click();

  await expect(page.getByText("Anki notes added: 1 of 1")).toBeVisible();
  expect(added).toEqual([
    expect.objectContaining({
      deckName: "Lute",
      fields: { Front: text, Back: "a test word" },
    }),
  ]);
});

test("the page says why Anki can't be reached", async ({ page }) => {
  await page.route(`${ANKICONNECT_URL}/**`, (route) => route.abort());
  await page.goto("/settings/anki");
  await expect(page.getByRole("alert")).toContainText("webCorsOriginList");
  await expect(page.getByRole("button", { name: "New export" })).toBeDisabled();
});

test("a shortcut in the reader makes notes of the hovered word, with its sentence", async ({
  page,
  request,
}) => {
  const added = await fakeAnki(page);
  const spec = await request.post("/api/v1/anki/specs", {
    data: {
      name: "Sentences",
      deckName: "Lute",
      noteType: "Basic",
      fieldMapping: { Front: "{ term }", Back: "{ sentence }" },
    },
  });
  expect(spec.status()).toBe(201);
  const shortcut = await request.put("/api/v1/shortcuts", {
    data: { keys: { hotkey_PostTermsToAnki: "shift+KeyA" } },
  });
  expect(shortcut.ok()).toBe(true);

  try {
    const target = newWord();
    const bookId = await createBook(request, {
      title: `Anki ${target}`,
      text: `Here is ${target}. Another sentence.`,
    });
    await openReader(page, bookId);
    await word(page, target).hover();
    await page.keyboard.press("Shift+A");

    await expect(page.getByText("Anki notes added: 1 of 1")).toBeVisible();
    expect(added).toEqual([
      expect.objectContaining({
        fields: { Front: target, Back: `Here is ${target}.` },
      }),
    ]);
  } finally {
    await request.put("/api/v1/shortcuts", {
      data: { keys: { hotkey_PostTermsToAnki: null } },
    });
  }
});
