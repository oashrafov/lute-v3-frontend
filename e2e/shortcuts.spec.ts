import { expect, test, type Page } from "@playwright/test";
import {
  createBook,
  failOnAppErrors,
  newWord,
  openReader,
  word,
} from "./helpers";

failOnAppErrors();

// Tests share the backend: restore the keys they change, as Lute stores them.
const DEFAULT_KEYS = {
  hotkey_Status1: "Digit1",
  hotkey_Status2: "Digit2",
  hotkey_Status3: "Digit3",
};

test.afterEach(async ({ request }) => {
  const response = await request.put("/api/v1/shortcuts", {
    data: { keys: DEFAULT_KEYS },
  });
  expect(response.ok()).toBe(true);
});

/** The button that shows and records a shortcut's key on the settings page. */
function keyButton(page: Page, name: string) {
  return page.getByRole("button", { description: name, exact: true });
}

function saved(page: Page) {
  return page.waitForResponse(
    (r) =>
      r.url().endsWith("/api/v1/shortcuts") &&
      r.request().method() === "PUT" &&
      r.ok()
  );
}

test("a rebound shortcut is saved to Lute and used in the reader", async ({
  page,
  request,
}) => {
  await page.goto("/settings/shortcuts");
  const button = keyButton(page, "Set status to 3");
  await expect(button).toHaveText("3");

  const saving = saved(page);
  await button.click();
  // Shift+3 types "#", which Lute stores as the key's position.
  await page.keyboard.press("Shift+Digit3");
  const body = (await (await saving).request().postDataJSON()) as {
    keys: Record<string, string | null>;
  };
  expect(body.keys).toEqual({ hotkey_Status3: "shift+Digit3" });

  await page.reload();
  await expect(keyButton(page, "Set status to 3")).toHaveText(/Shift.*3|⇧.*3/);

  const target = newWord();
  const bookId = await createBook(request, {
    title: `Rebound ${target}`,
    text: `${target} ${newWord()}.`,
  });
  await openReader(page, bookId);
  await word(page, target).hover();
  await page.keyboard.press("Digit3");
  // Long enough for a status update, if there was one.
  await page.waitForTimeout(500);
  await expect(word(page, target)).toHaveAttribute("data-status", "0");
  await page.keyboard.press("Shift+Digit3");
  await expect(word(page, target)).toHaveAttribute("data-status", "3");
});

test("keys in Lute's legacy format are read, and kept until changed", async ({
  page,
  request,
}) => {
  // Lute stored the lowercased KeyboardEvent.key before it stored the code.
  const response = await request.put("/api/v1/shortcuts", {
    data: { keys: { hotkey_Status1: "1", hotkey_Status2: "bogus" } },
  });
  expect(response.ok()).toBe(true);

  const target = newWord();
  const bookId = await createBook(request, {
    title: `Legacy ${target}`,
    text: `${target} ${newWord()}.`,
  });
  await openReader(page, bookId);
  await word(page, target).hover();
  await page.keyboard.press("Digit1");
  await expect(word(page, target)).toHaveAttribute("data-status", "1");

  await page.goto("/settings/shortcuts");
  await expect(keyButton(page, "Set status to 1")).toHaveText("1");
  const saving = saved(page);
  await keyButton(page, "Set status to 3").click();
  await page.keyboard.press("Shift+Digit3");
  const body = (await (await saving).request().postDataJSON()) as {
    keys: Record<string, string | null>;
  };
  // The legacy and unreadable keys aren't rewritten.
  expect(body.keys).toEqual({ hotkey_Status3: "shift+Digit3" });
});

test("a key that another shortcut uses is rejected", async ({ page }) => {
  let puts = 0;
  page.on("request", (r) => {
    if (r.url().endsWith("/api/v1/shortcuts") && r.method() === "PUT") puts++;
  });
  await page.goto("/settings/shortcuts");
  await keyButton(page, "Set status to 1").click();
  await page.keyboard.press("KeyW");
  await expect(page.getByRole("alert")).toHaveText(
    'Already used by "Set status to Well Known".'
  );
  await page.keyboard.press("Escape");
  await expect(keyButton(page, "Set status to 1")).toHaveText("1");
  expect(puts).toBe(0);
});

test("removing a shortcut while recording ends the recording", async ({
  page,
}) => {
  await page.goto("/settings/shortcuts");
  const button = keyButton(page, "Set status to 3");
  await button.click();
  await expect(button).toHaveText("Press keys…");

  const saving = saved(page);
  await page
    .getByRole("button", { name: 'Remove the shortcut for "Set status to 3"' })
    .click();
  const body = (await (await saving).request().postDataJSON()) as {
    keys: Record<string, string | null>;
  };
  expect(body.keys).toEqual({ hotkey_Status3: null });
  await expect(button).toHaveText("Unassigned");
});

test("? opens the list of shortcuts, and ? or Escape closes it", async ({
  page,
}) => {
  await page.goto("/");
  // The hotkey is registered once the app has loaded.
  await expect(page.getByRole("main")).toBeVisible();
  const list = page.getByRole("dialog", { name: "Keyboard shortcuts" });
  await page.keyboard.press("Shift+Slash");
  await expect(list).toBeVisible();
  await expect(list).toContainText("Set status to Well Known");
  await page.keyboard.press("Shift+Slash");
  await expect(list).toBeHidden();
  await page.keyboard.press("Shift+Slash");
  await expect(list).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(list).toBeHidden();
});

test("the reader's shortcuts don't fire while a modal is open", async ({
  page,
  request,
}) => {
  const target = newWord();
  const bookId = await createBook(request, {
    title: `Modal ${target}`,
    text: `${target} ${newWord()}.`,
  });
  await openReader(page, bookId);
  await word(page, target).hover();

  const list = page.getByRole("dialog", { name: "Keyboard shortcuts" });
  await page.keyboard.press("Shift+Slash");
  await expect(list).toBeVisible();
  await page.keyboard.press("Digit3");
  await page.waitForTimeout(500);
  await expect(word(page, target)).toHaveAttribute("data-status", "0");

  await page.keyboard.press("Escape");
  await expect(list).toBeHidden();
  await page.mouse.move(0, 0);
  await word(page, target).hover();
  await page.keyboard.press("Digit3");
  await expect(word(page, target)).toHaveAttribute("data-status", "3");
});
