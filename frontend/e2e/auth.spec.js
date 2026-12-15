
import { test, expect } from "@playwright/test";

test.describe("ProjectMatch AI Authentication", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("renders the login page correctly", async ({ page }) => {
    await expect(
      page.getByRole("heading", { name: "Welcome back!" })
    ).toBeVisible();

    await expect(page.getByLabel("Email address")).toBeVisible();

    await expect(
      page.getByRole("textbox", { name: "Password" })
    ).toBeVisible();

    await expect(
      page.getByRole("button", { name: "Sign in" })
    ).toBeVisible();
  });

  test("switches from login to signup", async ({ page }) => {
    await page.getByRole("button", { name: "Create account" }).click();

    await expect(
      page.getByRole("heading", { name: "Create your account" })
    ).toBeVisible();

    await expect(
      page.getByText("Already have an account?")
    ).toBeVisible();
  });

  test("switches back from signup to login", async ({ page }) => {
    await page.getByRole("button", { name: "Create account" }).click();

    await page.getByRole("button", { name: "Sign in" }).last().click();

    await expect(
      page.getByRole("heading", { name: "Welcome back!" })
    ).toBeVisible();
  });

  test("toggles password visibility", async ({ page }) => {
    const passwordInput = page.getByRole("textbox", {
      name: "Password",
    });

    await passwordInput.fill("TestPassword123");

    await expect(passwordInput).toHaveAttribute("type", "password");

    await page.getByRole("button", { name: "Show password" }).click();

    await expect(passwordInput).toHaveAttribute("type", "text");

    await page.getByRole("button", { name: "Hide password" }).click();

    await expect(passwordInput).toHaveAttribute("type", "password");
  });

  test("shows signup password length validation", async ({ page }) => {
    await page.getByRole("button", { name: "Create account" }).click();

    await page.getByLabel("Email address").fill("test@example.com");

    await page.getByRole("textbox", { name: "Password" }).fill("short");

    await page.getByRole("button", { name: "Create account" }).click();

    await expect(page.getByRole("alert")).toHaveText(
      "Password must contain at least 8 characters."
    );
  });

  test("shows an error for invalid login credentials", async ({ page }) => {
    await page.getByLabel("Email address").fill("invalid-user@example.com");

    await page.getByRole("textbox", { name: "Password" }).fill(
      "WrongPassword123"
    );

    await page.getByRole("button", { name: "Sign in" }).click();

    await expect(page.getByRole("alert")).toBeVisible({
      timeout: 10000,
    });
  });
});
