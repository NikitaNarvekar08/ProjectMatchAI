
import { test, expect } from "@playwright/test";

test.describe("ProjectMatch AI My Projects Workflow", () => {
  test("creates, edits, searches, and deletes a project", async ({ page }) => {
    const uniqueId = Date.now();

    const email = `projects-e2e-${uniqueId}@example.com`;
    const password = "TestPassword123";

    const originalName = `E2E Test Project ${uniqueId}`;
    const updatedName = `Updated E2E Project ${uniqueId}`;

    // Register a separate test user.
    await page.goto("/");

    await page.getByRole("button", { name: "Create account" }).click();

    await page.getByLabel("Email address").fill(email);
    await page.getByRole("textbox", { name: "Password" }).fill(password);

    await page.getByRole("button", { name: "Create account" }).click();

    // Verify dashboard access.
    await expect(
      page.getByRole("heading", { name: /Welcome back,/ })
    ).toBeVisible({ timeout: 15000 });

    // Open My Projects.
    await page.getByRole("button", { name: /My Projects/i }).click();

    await expect(
      page.getByRole("heading", { name: "My Projects" })
    ).toBeVisible();

    // Open the add project form.
    await page.getByRole("button", { name: /Add New Project/i }).click();

    await expect(
      page.getByRole("dialog")
    ).toBeVisible();

    // Fill in project details.
    await page.getByLabel(/Project Name/i).fill(originalName);

    await page.getByLabel(/Description/i).fill(
      "This project was created automatically by a Playwright end-to-end test."
    );

    await page.getByLabel(/Category/i).selectOption({
      label: "Web Development",
    });

    await page.getByLabel(/Technologies/i).fill("React, JavaScript, CSS");

    // Save the project.
    await page.getByRole("button", { name: "Add Project" }).click();

    await expect(page.getByRole("dialog")).not.toBeVisible();

    await expect(
      page.getByRole("heading", { name: originalName })
    ).toBeVisible();

    // Edit the project.
    const projectCard = page.locator(".project-card").filter({
      has: page.getByRole("heading", { name: originalName }),
    });

    await projectCard.getByTitle("Edit project").click();

    await expect(
      page.getByRole("heading", { name: "Edit Project" })
    ).toBeVisible();

    await page.getByLabel(/Project Name/i).fill(updatedName);

    await page.getByLabel(/Description/i).fill(
      "This project has been updated by the Playwright end-to-end test."
    );

    await page.getByRole("button", { name: "Save Changes" }).click();

    await expect(page.getByRole("dialog")).not.toBeVisible();

    await expect(
      page.getByRole("heading", { name: updatedName })
    ).toBeVisible();

    await expect(
      page.getByRole("heading", { name: originalName })
    ).not.toBeVisible();

    // Search for the updated project.
    await page.getByPlaceholder("Search projects...").fill(updatedName);

    await expect(
      page.getByRole("heading", { name: updatedName })
    ).toBeVisible();

    // Clear the search.
    await page.getByPlaceholder("Search projects...").clear();

    // Delete the project.
    const updatedCard = page.locator(".project-card").filter({
      has: page.getByRole("heading", { name: updatedName }),
    });

    page.once("dialog", async (dialog) => {
      expect(dialog.message()).toBe(
        "Are you sure you want to delete this project?"
      );

      await dialog.accept();
    });

    await updatedCard.getByTitle("Delete project").click();

    // Verify that the project is deleted.
    await expect(
      page.getByRole("heading", { name: updatedName })
    ).not.toBeVisible();

    // Verify that the project list is empty for this new account.
    await expect(
      page.getByText("Your portfolio starts here")
    ).toBeVisible();
  });
});
