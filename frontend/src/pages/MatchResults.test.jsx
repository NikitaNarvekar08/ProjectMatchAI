
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
} from "vitest";

import {
  render,
  screen,
  fireEvent,
  waitFor,
  act,
} from "@testing-library/react";

import MatchResults from "./MatchResults";

import {
  getJobAnalysisHistory,
  getJobAnalysisDetails,
  deleteJobAnalysis,
} from "../services/jobService";

import jsPDF from "jspdf";

vi.mock("../services/jobService", () => ({
  getJobAnalysisHistory: vi.fn(),
  getJobAnalysisDetails: vi.fn(),
  deleteJobAnalysis: vi.fn(),
}));

vi.mock("jspdf", () => ({
  default: vi.fn(),
}));

const mockHistory = [
  {
    analysis_id: "analysis-1",
    job_description:
      "Looking for a React Developer with Python and FastAPI skills.",
    portfolio_skill_match: 75,
    analyzed_at: "2026-12-15T10:00:00Z",
  },
  {
    analysis_id: "analysis-2",
    job_description:
      "Looking for a Full Stack Developer with Node and MongoDB skills.",
    portfolio_skill_match: 60,
    analyzed_at: "2026-12-14T10:00:00Z",
  },
];

const mockResults = {
  analysis_id: "analysis-1",
  job_description:
    "Looking for a React Developer with Python and FastAPI skills.",
  analyzed_at: "2026-12-15T10:00:00Z",
  portfolio_skill_match: 75,
  total_projects_analyzed: 2,
  total_job_skills: 4,
  matched_portfolio_skills: ["Python", "React"],
  missing_portfolio_skills: ["Docker", "AWS"],
  project_results: [
    {
      project_id: "project-1",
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

let mockPdfDoc;

function setupPDFMock() {
  mockPdfDoc = {
    setFillColor: vi.fn(),
    rect: vi.fn(),
    setTextColor: vi.fn(),
    setFont: vi.fn(),
    setFontSize: vi.fn(),
    text: vi.fn(),
    roundedRect: vi.fn(),
    splitTextToSize: vi.fn((text) => [String(text)]),
    getTextWidth: vi.fn(() => 20),
    setDrawColor: vi.fn(),
    addPage: vi.fn(),
    setPage: vi.fn(),
    line: vi.fn(),
    save: vi.fn(),
    internal: {
      getNumberOfPages: vi.fn(() => 1),
      pageSize: {
        getWidth: vi.fn(() => 210),
        getHeight: vi.fn(() => 297),
      },
    },
  };

  // Use a regular function because the component calls:
  // new jsPDF()
  jsPDF.mockImplementation(function () {
    return mockPdfDoc;
  });
}

describe("MatchResults Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    getJobAnalysisHistory.mockResolvedValue({
      analyses: mockHistory,
    });

    getJobAnalysisDetails.mockImplementation(async (id) => ({
      ...mockResults,
      analysis_id: id,
      job_description:
        id === "analysis-2"
          ? mockHistory[1].job_description
          : mockResults.job_description,
    }));

    deleteJobAnalysis.mockResolvedValue({
      message: "Analysis deleted successfully.",
    });

    setupPDFMock();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders the Match Results heading and description", async () => {
    render(<MatchResults />);

    expect(
      await screen.findByRole("heading", {
        name: "Match Results",
      })
    ).toBeInTheDocument();

    expect(
      screen.getByText(/Review your saved job analyses/i)
    ).toBeInTheDocument();

    expect(
      await screen.findByText("Saved Analyses")
    ).toBeInTheDocument();
  });

  it("displays saved analysis history", async () => {
    render(<MatchResults />);

    expect(
      await screen.findByText("Saved Analyses")
    ).toBeInTheDocument();

    expect(
      screen.getAllByText(/Looking for a React Developer/).length
    ).toBeGreaterThan(0);

    expect(
      screen.getByText(/Looking for a Full Stack Developer/)
    ).toBeInTheDocument();

    expect(
      screen.getByText("75% portfolio match")
    ).toBeInTheDocument();

    expect(
      screen.getByText("60% portfolio match")
    ).toBeInTheDocument();
  });

  it("displays the selected analysis details", async () => {
    render(<MatchResults />);

    expect(
      await screen.findByRole("heading", {
        name: "Job Compatibility Overview",
      })
    ).toBeInTheDocument();

    expect(screen.getByText("75%")).toBeInTheDocument();

    expect(
      screen.getByText("ProjectMatch AI")
    ).toBeInTheDocument();

    expect(
      screen.getAllByText("Python").length
    ).toBeGreaterThan(0);

    expect(
      screen.getAllByText("Docker").length
    ).toBeGreaterThan(0);

    expect(
      screen.getByText("Project-wise Match Results")
    ).toBeInTheDocument();
  });

  it("shows the loading state while history is being fetched", async () => {
    let resolveHistory;

    getJobAnalysisHistory.mockReturnValue(
      new Promise((resolve) => {
        resolveHistory = resolve;
      })
    );

    render(<MatchResults />);

    expect(
      screen.getByText("Loading your match results...")
    ).toBeInTheDocument();

    await act(async () => {
      resolveHistory({
        analyses: [],
      });
    });

    expect(
      await screen.findByText("No Match Results Yet")
    ).toBeInTheDocument();
  });

  it("switches to another saved analysis when selected", async () => {
    render(<MatchResults />);

    await screen.findByText("Saved Analyses");

    const secondAnalysis = screen
      .getByText(/Looking for a Full Stack Developer/)
      .closest("button");

    expect(secondAnalysis).not.toBeNull();

    fireEvent.click(secondAnalysis);

    await waitFor(() => {
      expect(getJobAnalysisDetails).toHaveBeenCalledWith(
        "analysis-2"
      );
    });

    await waitFor(() => {
      expect(
        screen.getAllByText(
          /Looking for a Full Stack Developer with Node and MongoDB skills/
        ).length
      ).toBeGreaterThanOrEqual(2);
    });
  });

  it("shows the empty state when no saved analyses exist", async () => {
    getJobAnalysisHistory.mockResolvedValue({
      analyses: [],
    });

    render(<MatchResults />);

    expect(
      await screen.findByText("No Match Results Yet")
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        /You haven't saved any job analyses yet/
      )
    ).toBeInTheDocument();
  });

  it("displays an error when history loading fails", async () => {
    getJobAnalysisHistory.mockRejectedValue({
      response: {
        data: {
          detail: "Unable to fetch analysis history.",
        },
      },
    });

    render(<MatchResults />);

    expect(
      await screen.findByText(
        "Unable to fetch analysis history."
      )
    ).toBeInTheDocument();
  });

  it("deletes an analysis after user confirmation", async () => {
    const confirmSpy = vi
      .spyOn(window, "confirm")
      .mockReturnValue(true);

    render(<MatchResults />);

    await screen.findByText("Saved Analyses");

    const deleteButtons = screen.getAllByRole("button", {
      name: "Delete this saved analysis",
    });

    fireEvent.click(deleteButtons[0]);

    await waitFor(() => {
      expect(confirmSpy).toHaveBeenCalled();

      expect(deleteJobAnalysis).toHaveBeenCalledWith(
        "analysis-1"
      );
    });

    expect(
      await screen.findByText(
        "Analysis deleted successfully."
      )
    ).toBeInTheDocument();

    expect(
      screen.getByText("Saved Analyses")
    ).toBeInTheDocument();
  });

  it("does not delete an analysis when confirmation is cancelled", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(false);

    render(<MatchResults />);

    await screen.findByText("Saved Analyses");

    const deleteButtons = screen.getAllByRole("button", {
      name: "Delete this saved analysis",
    });

    fireEvent.click(deleteButtons[0]);

    expect(deleteJobAnalysis).not.toHaveBeenCalled();

    expect(
      screen.getAllByText(
        /Looking for a React Developer/
      ).length
    ).toBeGreaterThan(0);
  });

  it("displays an error when deleting an analysis fails", async () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);

    deleteJobAnalysis.mockRejectedValue({
      response: {
        data: {
          detail: "Unable to delete this analysis.",
        },
      },
    });

    render(<MatchResults />);

    await screen.findByText("Saved Analyses");

    const deleteButtons = screen.getAllByRole("button", {
      name: "Delete this saved analysis",
    });

    fireEvent.click(deleteButtons[0]);

    expect(
      await screen.findByText(
        "Unable to delete this analysis."
      )
    ).toBeInTheDocument();
  });

  it("generates and downloads the PDF report", async () => {
    render(<MatchResults />);

    const downloadButton = await screen.findByRole("button", {
      name: "Download PDF",
    });

    fireEvent.click(downloadButton);

    await waitFor(() => {
      expect(jsPDF).toHaveBeenCalled();

      expect(mockPdfDoc.save).toHaveBeenCalledWith(
        "ProjectMatch_AI_Match_Report.pdf"
      );
    });
  });
});
