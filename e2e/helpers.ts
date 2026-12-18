import {
  expect,
  test,
  type APIRequestContext,
  type Page,
} from "@playwright/test";

type AllowedApiError = {
  method: string;
  path: string | RegExp;
  status: number;
};

let allowedApiErrors: AllowedApiError[] = [];

/**
 * Lets the running test get an api error response, which failOnAppErrors
 * otherwise fails it for. `path` is the url's path, or a pattern for it.
 */
export function allowApiError(
  method: string,
  path: string | RegExp,
  status: number
) {
  allowedApiErrors.push({ method, path, status });
}

function isAllowedApiError(method: string, path: string, status: number) {
  return allowedApiErrors.some(
    (allowed) =>
      allowed.method === method &&
      allowed.status === status &&
      (typeof allowed.path === "string"
        ? allowed.path === path
        : allowed.path.test(path))
  );
}

/**
 * Fails each test of the file that has a page error, an api response of 400
 * or more (unless allowApiError allows it), or an error notification.
 */
export function failOnAppErrors() {
  let errors: string[] = [];
  test.beforeEach(({ page }) => {
    errors = [];
    allowedApiErrors = [];
    page.on("pageerror", (error) =>
      errors.push(`page error: ${error.message}`)
    );
    page.on("response", (response) => {
      const url = new URL(response.url());
      const method = response.request().method();
      if (
        url.pathname.startsWith("/api/v1/") &&
        response.status() >= 400 &&
        !isAllowedApiError(method, url.pathname, response.status())
      ) {
        errors.push(
          `${method} ${url.pathname}${url.search}: ${response.status()}`
        );
      }
    });
  });
  test.afterEach(async ({ page }) => {
    await expect(page.getByText("Something went wrong")).toHaveCount(0);
    expect(errors).toEqual([]);
  });
}

/** A made-up word, so a test's terms are its own. */
export function newWord() {
  const letters = "abcdefghijklmnopqrstuvwxyz";
  let word = "zq";
  for (let i = 0; i < 8; i++) {
    word += letters[Math.floor(Math.random() * letters.length)];
  }
  return word;
}

export async function languageId(request: APIRequestContext, name: string) {
  const response = await request.get("/api/v1/languages");
  expect(response.ok()).toBe(true);
  const languages: { id: number; name: string }[] = await response.json();
  const language = languages.find((l) => l.name === name);
  if (!language) throw new Error(`No language "${name}"`);
  return language.id;
}

/** Creates an English book and returns its id. */
export async function createBook(
  request: APIRequestContext,
  book: { title: string; text: string }
) {
  const response = await request.post("/api/v1/books", {
    multipart: {
      title: book.title,
      text: book.text,
      languageId: await languageId(request, "English"),
    },
  });
  expect(response.status()).toBe(201);
  const created: { id: number } = await response.json();
  return created.id;
}

/** Shows a page in the reader, once its words are saved as terms. */
export async function openReader(page: Page, bookId: number, pageNum = 1) {
  const opened = page.waitForResponse(
    (r) =>
      r.url().endsWith(`/api/v1/books/${bookId}/pages/${pageNum}/open`) &&
      r.ok()
  );
  await page.goto(`/books/${bookId}/pages/${pageNum}`);
  await opened;
  await expect(page.locator(".textitem").first()).toBeVisible();
}

/** A word of the text in the reader. */
export function word(page: Page, text: string, nth = 0) {
  return page.locator(`.textitem[data-text="${text}"]`).nth(nth);
}

/** The open term popup. */
export function popup(page: Page) {
  return page.locator(".mantine-Popover-dropdown:not([hidden])");
}

/** A silent WAV file. */
export function silentWav(seconds: number) {
  const sampleRate = 8000;
  const dataSize = sampleRate * seconds;
  const wav = Buffer.alloc(44 + dataSize);
  wav.write("RIFF", 0);
  wav.writeUInt32LE(36 + dataSize, 4);
  wav.write("WAVE", 8);
  wav.write("fmt ", 12);
  wav.writeUInt32LE(16, 16); // format chunk size
  wav.writeUInt16LE(1, 20); // PCM
  wav.writeUInt16LE(1, 22); // mono
  wav.writeUInt32LE(sampleRate, 24);
  wav.writeUInt32LE(sampleRate, 28); // bytes per second
  wav.writeUInt16LE(1, 32); // bytes per sample
  wav.writeUInt16LE(8, 34); // bits per sample
  wav.write("data", 36);
  wav.writeUInt32LE(dataSize, 40);
  wav.fill(128, 44); // 8-bit silence
  return wav;
}
