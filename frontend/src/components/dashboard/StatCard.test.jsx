
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { FolderKanban } from "lucide-react";

import StatCard from "./StatCard";

describe("StatCard Component", () => {
  const defaultProps = {
    title: "Total Projects",
    value: 12,
    change: "Saved projects",
    description: "in your portfolio",
    icon: FolderKanban,
    color: "blue",
  };

  it("renders the card title", () => {
    render(<StatCard {...defaultProps} />);

    expect(screen.getByText("Total Projects")).toBeInTheDocument();
  });

  it("renders the card value", () => {
    render(<StatCard {...defaultProps} />);

    expect(screen.getByText("12")).toBeInTheDocument();
  });

  it("renders the change text", () => {
    render(<StatCard {...defaultProps} />);

    expect(screen.getByText("Saved projects")).toBeInTheDocument();
  });

  it("renders the description", () => {
    render(<StatCard {...defaultProps} />);

    expect(screen.getByText("in your portfolio")).toBeInTheDocument();
  });

  it("applies the correct color class", () => {
    const { container } = render(<StatCard {...defaultProps} />);

    expect(
      container.querySelector(".stat-icon")
    ).toHaveClass("blue");
  });

  it("renders the supplied icon", () => {
    const { container } = render(<StatCard {...defaultProps} />);

    expect(
      container.querySelector(".stat-icon svg")
    ).toBeInTheDocument();
  });
});
