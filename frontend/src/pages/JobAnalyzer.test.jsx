
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import JobAnalyzer from "./JobAnalyzer";
import { analyzeJob } from "../services/jobService";
import api from "../services/api";

// Mock backend service calls
vi.mock("../services/jobService", () => ({
  analyzeJob: vi.fn(),
}));

vi.mock("../services/api", () => ({
  default: {
    post: vi.fn(),
  },
}));

const mockResults = {
  portfolio_skill_match: 75,
  total_projects_analyzed: 2,
  total_job_skills: 5,
  matched_portfolio_skills: ["Python", "React"],
  missing_portfolio_skills: ["Docker"],
  project_results: [
    {
      project_id: "project123",
      project_name: "ProjectMatch AI",
      category: "AI / Machine Learning",
      match_score: 85,
      text_similarity: 80,
      skill_match_percentage: 90,
      matched_skills: ["Python", "React"],
      missing_skills: ["Docker"],
    },
  ],
};

describe("JobAnalyzer Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    analyzeJob.mockResolvedValue(mockResults);
    api.post.mockResolvedValue({ data: { success: true } });
  });

  it("renders the Job Analyzer heading and input", () => {
    render(<JobAnalyzer />);

    expect(
      screen.getByRole("heading", {
        name: "Job Description Analyzer",
      })
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText("Job Description")
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: /Analyze Job/i })
    ).toBeInTheDocument();
  });

  it("updates the character counter when typing", async () => {
    const user = userEvent.setup();

    render(<JobAnalyzer />);

    const textarea = screen.getByLabelText("Job Description");

    await user.type(textarea, "Python developer");

    expect(screen.getByText("16 characters")).toBeInTheDocument();
  });

  it("shows validation error for descriptions shorter than 30 characters", async () => {
    const user = userEvent.setup();

    render(<JobAnalyzer />);

    await user.type(
      screen.getByLabelText("Job Description"),
      "Python developer"
    );

    await user.click(
      screen.getByRole("button", { name: /Analyze Job/i })
    );

    expect(
      screen.getByText(
        "Please enter a job description containing at least 30 characters."
      )
    ).toBeInTheDocument();

    expect(analyzeJob).not.toHaveBeenCalled();
  });

  it("analyzes a valid job description and displays results", async () => {
    const user = userEvent.setup();

    render(<JobAnalyzer />);

    const description =
      "We need a Python developer with React and Docker experience.";

    await user.type(
      screen.getByLabelText("Job Description"),
      description
    );

    await user.click(
      screen.getByRole("button", { name: /Analyze Job/i })
    );

    await waitFor(() => {
      expect(analyzeJob).toHaveBeenCalledWith(description);
    });

    expect(
      await screen.findByRole("heading", {
        name: "Your Matching Results",
      })
    ).toBeInTheDocument();

    expect(screen.getByText("75%")).toBeInTheDocument();
    expect(screen.getByText("ProjectMatch AI")).toBeInTheDocument();
    expect(screen.getAllByText("Python").length).toBeGreaterThan(0);
    expect(screen.getByText("Docker")).toBeInTheDocument();
    expect(screen.getByText("85%")).toBeInTheDocument();
  });

  it("creates job analysis and skill gap notifications", async () => {
    const user = userEvent.setup();

    render(<JobAnalyzer />);

    await user.type(
      screen.getByLabelText("Job Description"),
      "Python developer with React and Docker experience."
    );

    await user.click(
      screen.getByRole("button", { name: /Analyze Job/i })
    );

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledTimes(2);
    });

    expect(api.post).toHaveBeenNthCalledWith(
      1,
      "/api/notifications/",
      expect.objectContaining({
        title: "Job Analysis Completed",
        type: "job_analysis",
      })
    );

    expect(api.post).toHaveBeenNthCalledWith(
      2,
      "/api/notifications/",
      expect.objectContaining({
        title: "Skill Gap Alert",
        type: "skill_gap",
      })
    );
  });

  it("does not create a skill gap alert when no skills are missing", async () => {
    const user = userEvent.setup();

    analyzeJob.mockResolvedValue({
      ...mockResults,
      missing_portfolio_skills: [],
    });

    render(<JobAnalyzer />);

    await user.type(
      screen.getByLabelText("Job Description"),
      "Python developer with React and Docker experience."
    );

    await user.click(
      screen.getByRole("button", { name: /Analyze Job/i })
    );

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledTimes(1);
    });

    expect(api.post).toHaveBeenCalledWith(
      "/api/notifications/",
      expect.objectContaining({
        title: "Job Analysis Completed",
      })
    );

    expect(
      screen.getByText("Great! No missing skills identified.")
    ).toBeInTheDocument();
  });

  it("keeps analysis results visible if notification creation fails", async () => {
    const user = userEvent.setup();
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => {});

    api.post.mockRejectedValueOnce(
      new Error("Notification service unavailable")
    );

    render(<JobAnalyzer />);

    await user.type(
      screen.getByLabelText("Job Description"),
      "Python developer with React and Docker experience."
    );

    await user.click(
      screen.getByRole("button", { name: /Analyze Job/i })
    );

    expect(
      await screen.findByRole("heading", {
        name: "Your Matching Results",
      })
    ).toBeInTheDocument();

    expect(consoleError).toHaveBeenCalled();

    consoleError.mockRestore();
  });

  it("displays the backend error when job analysis fails", async () => {
    const user = userEvent.setup();

    analyzeJob.mockRejectedValue({
      response: {
        data: {
          detail: "Job analysis failed.",
        },
      },
    });

    render(<JobAnalyzer />);

    await user.type(
      screen.getByLabelText("Job Description"),
      "Python developer with React and Docker experience."
    );

    await user.click(
      screen.getByRole("button", { name: /Analyze Job/i })
    );

    expect(
      await screen.findByText("Job analysis failed.")
    ).toBeInTheDocument();
  });

  it("shows the loading state while analysis is running", async () => {
    const user = userEvent.setup();

    let resolveAnalysis;

    analyzeJob.mockReturnValue(
      new Promise((resolve) => {
        resolveAnalysis = resolve;
      })
    );

    render(<JobAnalyzer />);

    const textarea = screen.getByLabelText("Job Description");

    await user.type(
      textarea,
      "Python developer with React and Docker experience."
    );

    await user.click(
      screen.getByRole("button", { name: /Analyze Job/i })
    );

    expect(
      screen.getByRole("button", { name: /Analyzing/i })
    ).toBeDisabled();

    expect(textarea).toBeDisabled();

    resolveAnalysis(mockResults);

    await screen.findByRole("heading", {
      name: "Your Matching Results",
    });
  });
});
