
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import Sidebar from "./Sidebar";

describe("Sidebar Component", () => {
  const defaultProps = {
    activePage: "Dashboard",
    setActivePage: vi.fn(),
    onLogout: vi.fn(),
    user: {
      email: "test@example.com",
    },
  };

  it("renders all workspace menu items", () => {
    render(<Sidebar {...defaultProps} />);

    const menuItems = [
      "Dashboard",
      "My Projects",
      "Job Analyzer",
      "Match Results",
      "Skill Gap Analysis",
      "Analysis History",
    ];

    menuItems.forEach((item) => {
      expect(
        screen.getByRole("button", { name: item })
      ).toBeInTheDocument();
    });
  });

  it("renders the Settings button", () => {
    render(<Sidebar {...defaultProps} />);

    expect(
      screen.getByRole("button", { name: "Settings" })
    ).toBeInTheDocument();
  });

  it("highlights the active page", () => {
    render(<Sidebar {...defaultProps} />);

    const dashboardButton = screen.getByRole("button", {
      name: "Dashboard",
    });

    expect(dashboardButton).toHaveClass("active");
    expect(dashboardButton).toHaveAttribute("aria-current", "page");
  });

  it("does not highlight inactive pages", () => {
    render(<Sidebar {...defaultProps} />);

    const projectsButton = screen.getByRole("button", {
      name: "My Projects",
    });

    expect(projectsButton).not.toHaveClass("active");
  });

  it("calls setActivePage when a menu item is clicked", async () => {
    const user = userEvent.setup();
    const setActivePage = vi.fn();

    render(
      <Sidebar
        {...defaultProps}
        setActivePage={setActivePage}
      />
    );

    await user.click(
      screen.getByRole("button", { name: "My Projects" })
    );

    expect(setActivePage).toHaveBeenCalledWith("My Projects");
  });

  it("navigates to Settings when clicked", async () => {
    const user = userEvent.setup();
    const setActivePage = vi.fn();

    render(
      <Sidebar
        {...defaultProps}
        setActivePage={setActivePage}
      />
    );

    await user.click(
      screen.getByRole("button", { name: "Settings" })
    );

    expect(setActivePage).toHaveBeenCalledWith("Settings");
  });

  it("displays the logged-in user's email", () => {
    render(<Sidebar {...defaultProps} />);

    expect(
      screen.getByText("test@example.com")
    ).toBeInTheDocument();
  });

  it("calls onLogout when Logout is clicked", async () => {
    const user = userEvent.setup();
    const onLogout = vi.fn();

    render(
      <Sidebar
        {...defaultProps}
        onLogout={onLogout}
      />
    );

    await user.click(
      screen.getByRole("button", { name: "Logout" })
    );

    expect(onLogout).toHaveBeenCalledTimes(1);
  });
});
