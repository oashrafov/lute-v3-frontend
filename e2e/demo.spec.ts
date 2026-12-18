import { expect, test } from "@playwright/test";
import { failOnAppErrors } from "./helpers";

failOnAppErrors();

// It deletes everything, so playwright.config.ts runs it after the others.
test("clearing the demo data empties the database", async ({
  page,
  request,
}) => {
  await page.goto("/");
  const cleared = page.waitForResponse(
    (r) => r.url().endsWith("/api/v1/demo") && r.request().method() === "DELETE"
  );
  await page.getByRole("button", { name: "clear out the database" }).click();
  expect((await cleared).ok()).toBe(true);
  await expect(page.getByText("Demo data cleared!")).toBeVisible();
  await expect(page.getByText("Welcome to Lute")).toBeVisible();

  const state = await (await request.get("/api/v1/app/state")).json();
  expect(state).toMatchObject({
    isDemoData: false,
    hasBooks: false,
    hasLanguages: false,
  });
});
