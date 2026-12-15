
import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  render,
  screen,
  fireEvent,
  waitFor,
} from "@testing-library/react";

import MyProjects from "./MyProjects";

import {
  getProjects,
  createProject,
  updateProject,
  deleteProject,
} from "../services/projectService";

vi.mock("../services/projectService", () => ({
  getProjects: vi.fn(),
  createProject: vi.fn(),
  updateProject: vi.fn(),
  deleteProject: vi.fn(),
}));

const mockProjects = [
  {
    id: "project-1",
    name: "ProjectMatch AI",
    description: "An AI-powered project and job matching platform.",
    category: "AI / Machine Learning",
    technologies: ["Python", "React", "MongoDB"],
    github_url: "https://github.com/user/projectmatch",
    live_demo_url: "https://projectmatch.example.com",
  },
  {
    id: "project-2",
    name: "StudentSpend",
    description: "A student expense and budget management application.",
    category: "Web Development",
    technologies: ["React", "Node.js", "MongoDB"],
    github_url: "",
    live_demo_url: "",
  },
];

describe("MyProjects Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    getProjects.mockResolvedValue({
      projects: mockProjects,
    });

    createProject.mockResolvedValue({});
    updateProject.mockResolvedValue({});
    deleteProject.mockResolvedValue({});

    vi.spyOn(window, "confirm").mockReturnValue(true);
  });

  it("renders the My Projects heading and description", async () => {
    render(<MyProjects />);

    expect(
      screen.getByRole("heading", { name: "My Projects" })
    ).toBeInTheDocument();

    expect(
      screen.getByText(/Showcase your work/i)
    ).toBeInTheDocument();

    await screen.findByText("ProjectMatch AI");
  });

  it("displays the saved projects", async () => {
    render(<MyProjects />);

    expect(
      await screen.findByText("ProjectMatch AI")
    ).toBeInTheDocument();

    expect(screen.getByText("StudentSpend")).toBeInTheDocument();
    expect(screen.getByText("Python")).toBeInTheDocument();
    expect(screen.getByText("Node.js")).toBeInTheDocument();
  });

  it("displays the correct project statistics", async () => {
    render(<MyProjects />);

    await screen.findByText("ProjectMatch AI");

    expect(
      screen.getByText("Total Projects").parentElement
    ).toHaveTextContent("2");

    // Python, React, MongoDB, Node.js = 4 unique technologies
    expect(
      screen.getByText("Technologies Used").parentElement
    ).toHaveTextContent("4");
  });

  it("shows the loading state while projects are being fetched", () => {
    getProjects.mockReturnValue(new Promise(() => {}));

    render(<MyProjects />);

    expect(
      screen.getByText("Loading your projects...")
    ).toBeInTheDocument();
  });

  it("displays an error when project loading fails", async () => {
    getProjects.mockRejectedValue({
      response: {
        data: {
          detail: "Unable to fetch projects.",
        },
      },
    });

    render(<MyProjects />);

    expect(
      await screen.findByRole("alert")
    ).toHaveTextContent("Unable to fetch projects.");
  });

  it("filters projects by project name", async () => {
    render(<MyProjects />);

    await screen.findByText("ProjectMatch AI");

    fireEvent.change(
      screen.getByPlaceholderText("Search projects..."),
      { target: { value: "StudentSpend" } }
    );

    expect(screen.getByText("StudentSpend")).toBeInTheDocument();
    expect(screen.queryByText("ProjectMatch AI")).not.toBeInTheDocument();
  });

  it("filters projects by category and technology", async () => {
    render(<MyProjects />);

    await screen.findByText("ProjectMatch AI");

    const searchInput = screen.getByPlaceholderText("Search projects...");

    fireEvent.change(searchInput, {
      target: { value: "Machine Learning" },
    });

    expect(screen.getByText("ProjectMatch AI")).toBeInTheDocument();
    expect(screen.queryByText("StudentSpend")).not.toBeInTheDocument();

    fireEvent.change(searchInput, {
      target: { value: "Node.js" },
    });

    expect(screen.getByText("StudentSpend")).toBeInTheDocument();
    expect(screen.queryByText("ProjectMatch AI")).not.toBeInTheDocument();
  });

  it("shows the empty state when no projects exist", async () => {
    getProjects.mockResolvedValue({ projects: [] });

    render(<MyProjects />);

    expect(
      await screen.findByText("Your portfolio starts here")
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: /Add Your First Project/i })
    ).toBeInTheDocument();
  });

  it("shows a message when no search results match", async () => {
    render(<MyProjects />);

    await screen.findByText("ProjectMatch AI");

    fireEvent.change(
      screen.getByPlaceholderText("Search projects..."),
      { target: { value: "UnknownProject" } }
    );

    expect(
      screen.getByText("No matching projects found")
    ).toBeInTheDocument();
  });

  it("opens the add project form", async () => {
    render(<MyProjects />);

    await screen.findByText("ProjectMatch AI");

    fireEvent.click(
      screen.getByRole("button", { name: /Add New Project/i })
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { name: "Add New Project" })
    ).toBeInTheDocument();
  });

  it("creates a new project successfully", async () => {
    const newProject = {
      id: "project-3",
      name: "Portfolio Website",
      description: "A personal portfolio website for developers.",
      category: "Web Development",
      technologies: ["React", "CSS"],
      github_url: null,
      live_demo_url: null,
    };

    getProjects
      .mockResolvedValueOnce({ projects: mockProjects })
      .mockResolvedValueOnce({ projects: [...mockProjects, newProject] });

    render(<MyProjects />);

    await screen.findByText("ProjectMatch AI");

    fireEvent.click(
      screen.getByRole("button", { name: /Add New Project/i })
    );

    fireEvent.change(screen.getByLabelText(/Project Name/i), {
      target: { value: "Portfolio Website" },
    });

    fireEvent.change(screen.getByLabelText(/Description/i), {
      target: {
        value: "A personal portfolio website for developers.",
      },
    });

    fireEvent.change(screen.getByLabelText(/Technologies/i), {
      target: { value: "React, CSS" },
    });

    fireEvent.click(
      screen.getByRole("button", { name: "Add Project" })
    );

    await waitFor(() => {
      expect(createProject).toHaveBeenCalledWith({
        name: "Portfolio Website",
        description: "A personal portfolio website for developers.",
        category: "Web Development",
        technologies: ["React", "CSS"],
        github_url: null,
        live_demo_url: null,
      });
    });

    expect(
      await screen.findByText("Portfolio Website")
    ).toBeInTheDocument();
  });

  it("shows an error when no valid technology is entered", async () => {
    render(<MyProjects />);

    await screen.findByText("ProjectMatch AI");

    fireEvent.click(
      screen.getByRole("button", { name: /Add New Project/i })
    );

    fireEvent.change(screen.getByLabelText(/Project Name/i), {
      target: { value: "Test Project" },
    });

    fireEvent.change(screen.getByLabelText(/Description/i), {
      target: { value: "This is a test project description." },
    });

    fireEvent.change(screen.getByLabelText(/Technologies/i), {
      target: { value: "   " },
    });

    fireEvent.click(
      screen.getByRole("button", { name: "Add Project" })
    );

    const alerts = screen.getAllByRole("alert");

    expect(alerts[0]).toHaveTextContent(
      "Please enter at least one technology."
    );

    expect(createProject).not.toHaveBeenCalled();
  });

  it("opens the edit form with existing project details", async () => {
    render(<MyProjects />);

    await screen.findByText("ProjectMatch AI");

    fireEvent.click(
      screen.getAllByTitle("Edit project")[0]
    );

    expect(
      screen.getByRole("heading", { name: "Edit Project" })
    ).toBeInTheDocument();

    expect(screen.getByLabelText(/Project Name/i)).toHaveValue(
      "ProjectMatch AI"
    );

    expect(screen.getByLabelText(/Technologies/i)).toHaveValue(
      "Python, React, MongoDB"
    );
  });

  it("updates an existing project successfully", async () => {
    render(<MyProjects />);

    await screen.findByText("ProjectMatch AI");

    fireEvent.click(
      screen.getAllByTitle("Edit project")[0]
    );

    fireEvent.change(screen.getByLabelText(/Project Name/i), {
      target: { value: "Updated ProjectMatch AI" },
    });

    fireEvent.click(
      screen.getByRole("button", { name: "Save Changes" })
    );

    await waitFor(() => {
      expect(updateProject).toHaveBeenCalledWith(
        "project-1",
        expect.objectContaining({
          name: "Updated ProjectMatch AI",
          technologies: ["Python", "React", "MongoDB"],
        })
      );
    });
  });

  it("deletes a project after user confirmation", async () => {
    render(<MyProjects />);

    await screen.findByText("ProjectMatch AI");

    fireEvent.click(
      screen.getAllByTitle("Delete project")[0]
    );

    expect(window.confirm).toHaveBeenCalledWith(
      "Are you sure you want to delete this project?"
    );

    await waitFor(() => {
      expect(deleteProject).toHaveBeenCalledWith("project-1");
    });

    await waitFor(() => {
      expect(screen.queryByText("ProjectMatch AI")).not.toBeInTheDocument();
    });

    expect(screen.getByText("StudentSpend")).toBeInTheDocument();
  });

  it("does not delete a project when confirmation is cancelled", async () => {
    window.confirm.mockReturnValue(false);

    render(<MyProjects />);

    await screen.findByText("ProjectMatch AI");

    fireEvent.click(
      screen.getAllByTitle("Delete project")[0]
    );

    expect(deleteProject).not.toHaveBeenCalled();
    expect(screen.getByText("ProjectMatch AI")).toBeInTheDocument();
  });

  it("displays an error when project deletion fails", async () => {
    deleteProject.mockRejectedValue({
      response: {
        data: {
          detail: "Unable to delete this project.",
        },
      },
    });

    render(<MyProjects />);

    await screen.findByText("ProjectMatch AI");

    fireEvent.click(
      screen.getAllByTitle("Delete project")[0]
    );

    await waitFor(() => {
      expect(
        screen.getAllByRole("alert").some((alert) =>
          alert.textContent.includes("Unable to delete this project.")
        )
      ).toBe(true);
    });
  });

  it("displays an error when project creation fails", async () => {
    createProject.mockRejectedValue({
      response: {
        data: {
          detail: "Unable to save this project.",
        },
      },
    });

    render(<MyProjects />);

    await screen.findByText("ProjectMatch AI");

    fireEvent.click(
      screen.getByRole("button", { name: /Add New Project/i })
    );

    fireEvent.change(screen.getByLabelText(/Project Name/i), {
      target: { value: "Test Project" },
    });

    fireEvent.change(screen.getByLabelText(/Description/i), {
      target: { value: "This is a test project description." },
    });

    fireEvent.change(screen.getByLabelText(/Technologies/i), {
      target: { value: "React, JavaScript" },
    });

    fireEvent.click(
      screen.getByRole("button", { name: "Add Project" })
    );

    await waitFor(() => {
      expect(
        screen.getAllByRole("alert").some((alert) =>
          alert.textContent.includes("Unable to save this project.")
        )
      ).toBe(true);
    });
  });
});
