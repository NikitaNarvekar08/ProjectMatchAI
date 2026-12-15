
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";

import StatCard from "./StatCard";

// Simple mock icon component
function MockIcon({ size }) {
  return <svg data-testid="stat-icon" width={size} height={size} />;
}

describe("StatCard Component", () => {
  const defaultProps = {
    title: "Total Projects",
    value: "12",
    change: "+2 this week",
    description: "Compared to last week",
    icon: MockIcon,
    color: "blue",
  };

  it("renders the card title", () => {
    render(<StatCard {...defaultProps} />);

    expect(screen.getByText("Total Projects")).toBeInTheDocument();
  });

  it("renders the card value", () => {
    render(<StatCard {...defaultProps} />);

    expect(screen.getByRole("heading", { name: "12" })).toBeInTheDocument();
  });

  it("renders the percentage or change text", () => {
    render(<StatCard {...defaultProps} />);

    expect(screen.getByText("+2 this week")).toBeInTheDocument();
  });

  it("renders the description", () => {
    render(<StatCard {...defaultProps} />);

    expect(
      screen.getByText("Compared to last week")
    ).toBeInTheDocument();
  });

  it("renders the supplied icon", () => {
    render(<StatCard {...defaultProps} />);

    expect(screen.getByTestId("stat-icon")).toBeInTheDocument();
    expect(screen.getByTestId("stat-icon")).toHaveAttribute("width", "22");
  });

  it("applies the supplied color class", () => {
    const { container } = render(<StatCard {...defaultProps} />);

    expect(container.querySelector(".stat-icon")).toHaveClass("blue");
  });

  it("renders different values when different props are supplied", () => {
    render(
      <StatCard
        {...defaultProps}
        title="Jobs Analyzed"
        value="25"
        change="+5 this month"
        description="Analysis completed"
      />
    );

    expect(screen.getByText("Jobs Analyzed")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "25" })).toBeInTheDocument();
    expect(screen.getByText("+5 this month")).toBeInTheDocument();
    expect(screen.getByText("Analysis completed")).toBeInTheDocument();
  });
});
