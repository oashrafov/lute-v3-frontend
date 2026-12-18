import { expect, test, type APIRequestContext } from "@playwright/test";
import { failOnAppErrors } from "./helpers";

async function getSettings(request: APIRequestContext) {
  const response = await request.get("/api/v1/settings");
  expect(response.ok()).toBe(true);
  return (await response.json()) as Record<string, unknown>;
}

/** Puts back the settings a test changes, since tests share the backend. */
function restoreSettings() {
  let saved: Record<string, unknown> = {};
  test.beforeEach(async ({ request }) => {
    saved = await getSettings(request);
  });
  test.afterEach(async ({ request }) => {
    const response = await request.patch("/api/v1/settings", {
      data: {
        showStreakOnHome: saved.showStreakOnHome,
        statsCalculationSampleSize: saved.statsCalculationSampleSize,
        isBackupEnabled: saved.isBackupEnabled,
        backupDirectory: saved.backupDirectory,
      },
    });
    expect(response.ok()).toBe(true);
  });
}

restoreSettings();

test.describe("without errors", () => {
  failOnAppErrors();

  test("saved settings are kept after a reload", async ({ page, request }) => {
    const before = await getSettings(request);
    await page.goto("/settings");
    const streak = page.getByLabel("Show reading streak on home page");
    const sampleSize = page.getByLabel("Book stats page sample size");
    const wasChecked = await streak.isChecked();
    await streak.setChecked(!wasChecked);
    const newSize = String(Number(before.statsCalculationSampleSize) + 1);
    await sampleSize.fill(newSize);
    await page.getByRole("button", { name: "Save" }).click();
    await expect(page.getByText("Settings saved")).toBeVisible();

    await page.reload();
    await expect(streak).toBeChecked({ checked: !wasChecked });
    await expect(sampleSize).toHaveValue(newSize);
    const after = await getSettings(request);
    expect(after.showStreakOnHome).toBe(!wasChecked);
    expect(after.statsCalculationSampleSize).toBe(Number(newSize));
  });

  test("the MeCab test says why a path doesn't work", async ({ page }) => {
    await page.goto("/settings");
    await page
      .getByLabel("MECAB_PATH environment variable")
      .fill("/no/such/libmecab.so");
    await page
      .getByRole("button", { name: "Test my MeCab configuration" })
      .click();
    await expect(page.getByText(/cannot load library/)).toBeVisible();
  });
});

test("a backup directory that doesn't exist is an error on its field", async ({
  page,
  request,
}) => {
  const before = await getSettings(request);
  await page.goto("/settings");
  await page.getByLabel("Enabled", { exact: true }).check();
  const directory = page.getByLabel("Directory", { exact: true });
  await directory.fill("/no/such/lute/backups");
  await page.getByRole("button", { name: "Save" }).click();

  await expect(page.getByText(/isn't an existing directory/)).toBeVisible();
  await expect(directory).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByText("Settings saved")).toHaveCount(0);
  expect((await getSettings(request)).backupDirectory).toBe(
    before.backupDirectory
  );
});
