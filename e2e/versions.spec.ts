import { expect, test, type Page } from "@playwright/test";
import { failOnAppErrors } from "./helpers";

function versions(...apis: { major: number; version: string }[]) {
  return {
    lute: "9.9.9",
    apis: apis.map((api) => ({
      ...api,
      basePath: `/api/v${api.major}`,
      openapi: `/api/v${api.major}/openapi.json`,
      deprecated: false,
      sunset: null,
    })),
  };
}

/** Answers `GET /api/versions` with `body`, or with a 404 if it's null. */
async function fakeVersions(page: Page, body: object | null) {
  await page.route("**/api/versions", (route) =>
    body
      ? route.fulfill({ json: body })
      : route.fulfill({
          status: 404,
          contentType: "application/problem+json",
          json: { type: "about:blank", title: "Not Found", status: 404 },
        })
  );
}

test.describe("a compatible Lute", () => {
  failOnAppErrors();

  test("About shows Lute's and the app's versions", async ({
    page,
    request,
  }) => {
    const served = await (await request.get("/api/versions")).json();
    const api: string = served.apis[0].version;
    await page.goto("/");
    await page.getByRole("button", { name: "About" }).click();
    await page.getByRole("menuitem", { name: "Software info" }).click();
    const about = page.getByRole("dialog");
    await expect(about).toContainText(`${served.lute} (api ${api})`);
    await expect(about).toContainText(
      /App version: \d+\.\d+\.\d+ \(for Lute api 1\.\d+\)/
    );
  });

  test("a deprecated api is announced", async ({ page }) => {
    const body = versions({ major: 1, version: "1.99.0" });
    body.apis[0] = { ...body.apis[0], deprecated: true };
    await fakeVersions(page, body);
    await page.goto("/");
    const notice = page
      .locator(".mantine-Notification-root")
      .filter({ hasText: "Lute will drop this app's api" });
    await expect(notice).toBeVisible();
    await expect(notice).toContainText("will stop serving it.");

    // Once closed, it stays closed while the user moves around the app.
    await notice.locator(".mantine-Notification-closeButton").click();
    await expect(notice).toHaveCount(0);
    await page.getByRole("button", { name: "Settings" }).click();
    await page.getByRole("menuitem", { name: "General" }).click();
    await expect(page).toHaveURL(/\/settings$/);
    await expect(notice).toHaveCount(0);
  });
});

// These Lutes don't serve the app's api, so the app's requests fail on purpose.
test.describe("an incompatible Lute", () => {
  test("a Lute without the api", async ({ page }) => {
    await fakeVersions(page, null);
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Lute's api isn't available" })
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Lute releases" })
    ).toBeVisible();
  });

  test("a Lute of a newer major", async ({ page }) => {
    await fakeVersions(page, versions({ major: 2, version: "2.3.0" }));
    await page.goto("/books");
    await expect(
      page.getByRole("heading", {
        name: "This app doesn't work with this Lute",
      })
    ).toBeVisible();
    await expect(
      page.getByText("Your Lute (9.9.9) serves api 2.3.0.")
    ).toBeVisible();
    await expect(
      page.getByText("Use a version of this app that works with api 2.3.0.")
    ).toBeVisible();
  });

  test("a Lute of an older major", async ({ page }) => {
    await fakeVersions(page, versions({ major: 0, version: "0.9.0" }));
    await page.goto("/");
    await expect(
      page.getByText("Update Lute to a version that serves api 1.")
    ).toBeVisible();
  });

  test("the app works once Lute is compatible", async ({ page }) => {
    await fakeVersions(page, null);
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Lute's api isn't available" })
    ).toBeVisible();
    await page.unroute("**/api/versions");
    await page.getByRole("button", { name: "Try again" }).click();
    await expect(page.getByRole("button", { name: "About" })).toBeVisible();
  });
});
