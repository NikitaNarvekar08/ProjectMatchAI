
import { test, expect } from "@playwright/test";

test.describe("ProjectMatch AI Authentication Flow", () => {
  test("registers a new user, opens dashboard, and logs out", async ({
    page,
  }) => {
    // Generate a unique test account.
    const uniqueEmail = `e2e-${Date.now()}@example.com`;
    const testPassword = "TestPassword123";

    // Open signup page.
    await page.goto("/");

    await page.getByRole("button", { name: "Create account" }).click();

    await expect(
      page.getByRole("heading", { name: "Create your account" })
    ).toBeVisible();

    // Register the test account.
    await page.getByLabel("Email address").fill(uniqueEmail);

    await page.getByRole("textbox", { name: "Password" }).fill(testPassword);

    await page.getByRole("button", { name: "Create account" }).click();

    // Verify successful authentication and dashboard access.
    await expect(
      page.getByRole("heading", { name: /Welcome back,/ })
    ).toBeVisible({ timeout: 15000 });

    // Verify authentication token is stored.
    const token = await page.evaluate(() =>
      localStorage.getItem("projectmatch_token")
    );

    expect(token).toBeTruthy();

    // Log out.
    await page.getByRole("button", { name: "Logout" }).click();

    // Verify the login page returns.
    await expect(
      page.getByRole("heading", { name: "Welcome back!" })
    ).toBeVisible();

    // Verify the authentication token is removed.
    const tokenAfterLogout = await page.evaluate(() =>
      localStorage.getItem("projectmatch_token")
    );

    expect(tokenAfterLogout).toBeNull();
  });
});
