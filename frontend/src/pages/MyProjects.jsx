
import { useCallback, useEffect, useState } from "react";

import {
  Plus,
  Search,
  FolderKanban,
  Code2,
  ExternalLink,
  Pencil,
  Trash2,
  X,
  LoaderCircle,
} from "lucide-react";

import {
  getProjects,
  createProject,
  updateProject,
  deleteProject,
} from "../services/projectService";

import "./MyProjects.css";

const emptyForm = {
  name: "",
  description: "",
  category: "Web Development",
  technologies: "",
  github_url: "",
  live_demo_url: "",
};

function MyProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  // Load projects
  const loadProjects = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getProjects();
      setProjects(data.projects || []);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load projects. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Load projects when component mounts
  useEffect(() => {
    const timer = setTimeout(() => {
      loadProjects();
    }, 0);

    return () => clearTimeout(timer);
  }, [loadProjects]);

  // Handle form input changes
  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // Open add project form
  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
    setError("");
  };

  // Open edit project form
  const openEditForm = (project) => {
    setEditingId(project.id);

    setForm({
      name: project.name,
      description: project.description,
      category: project.category,
      technologies: project.technologies.join(", "),
      github_url: project.github_url || "",
      live_demo_url: project.live_demo_url || "",
    });

    setShowForm(true);
    setError("");
  };

  // Add or update project
  const handleSubmit = async (e) => {
    e.preventDefault();

    const projectData = {
      name: form.name.trim(),
      description: form.description.trim(),
      category: form.category.trim(),
      technologies: form.technologies
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
      github_url: form.github_url.trim() || null,
      live_demo_url: form.live_demo_url.trim() || null,
    };

    if (projectData.technologies.length === 0) {
      setError("Please enter at least one technology.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      if (editingId) {
        await updateProject(editingId, projectData);
      } else {
        await createProject(projectData);
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);

      await loadProjects();
    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        Array.isArray(detail)
          ? detail.map((item) => item.msg).join(", ")
          : detail || "Unable to save project."
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete project
  const handleDelete = async (projectId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this project?"
    );

    if (!confirmed) return;

    try {
      setError("");

      await deleteProject(projectId);

      setProjects((previous) =>
        previous.filter((project) => project.id !== projectId)
      );
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to delete project."
      );
    }
  };

  // Search and filter projects
  const filteredProjects = projects.filter((project) => {
    const query = search.toLowerCase();

    return (
      project.name.toLowerCase().includes(query) ||
      project.category.toLowerCase().includes(query) ||
      project.technologies.some((tech) =>
        tech.toLowerCase().includes(query)
      )
    );
  });

  return (
    <div className="my-projects-page">

      {/* Page Heading */}
      <section className="projects-heading">
        <div>
          <div className="projects-eyebrow">
            <FolderKanban size={15} />
            YOUR PORTFOLIO
          </div>

          <h1>My Projects</h1>

          <p>
            Showcase your work, organize your skills,
            and build a stronger developer portfolio.
          </p>
        </div>

        <button
          className="projects-add-button"
          onClick={openAddForm}
        >
          <Plus size={18} />
          Add New Project
        </button>
      </section>

      {/* Project Statistics */}
      <section className="projects-overview">

        <div className="project-overview-card">
          <div className="overview-icon">
            <FolderKanban size={21} />
          </div>

          <div>
            <span>Total Projects</span>
            <strong>{projects.length}</strong>
          </div>
        </div>

        <div className="project-overview-card">
          <div className="overview-icon purple">
            <Code2 size={21} />
          </div>

          <div>
            <span>Technologies Used</span>

            <strong>
              {
                new Set(
                  projects.flatMap(
                    (project) => project.technologies
                  )
                ).size
              }
            </strong>
          </div>
        </div>

      </section>

      {/* Projects Toolbar */}
      <section className="projects-toolbar">

        <div>
          <h2>Your Portfolio</h2>
          <p>Manage and organize all your projects.</p>
        </div>

        <div className="projects-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

      </section>

      {/* Error Message */}
      {error && (
        <div className="projects-error" role="alert">
          {error}
        </div>
      )}

      {/* Loading / Empty / Project List */}
      {loading ? (

        <div className="projects-loading">
          <LoaderCircle
            className="loading-spin"
            size={28}
          />
          <p>Loading your projects...</p>
        </div>

      ) : filteredProjects.length === 0 ? (

        <div className="projects-empty">

          <div className="empty-project-icon">
            <FolderKanban size={32} />
          </div>

          <h3>
            {search
              ? "No matching projects found"
              : "Your portfolio starts here"}
          </h3>

          <p>
            {search
              ? "Try another project name or technology."
              : "Add your first project and showcase your development skills."}
          </p>

          {!search && (
            <button
              className="projects-add-button"
              onClick={openAddForm}
            >
              <Plus size={18} />
              Add Your First Project
            </button>
          )}

        </div>

      ) : (

        <div className="projects-grid">

          {filteredProjects.map((project) => (

            <article
              className="project-card"
              key={project.id}
            >

              <div className="project-card-top">

                <div className="project-card-icon">
                  <FolderKanban size={23} />
                </div>

                <div className="project-card-actions">

                  <button
                    type="button"
                    title="Edit project"
                    onClick={() => openEditForm(project)}
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    type="button"
                    title="Delete project"
                    onClick={() => handleDelete(project.id)}
                  >
                    <Trash2 size={16} />
                  </button>

                </div>
              </div>

              <span className="project-category">
                {project.category}
              </span>

              <h3>{project.name}</h3>

              <p className="project-description">
                {project.description}
              </p>

              <div className="project-technologies">

                {project.technologies.map((tech) => (
                  <span key={tech}>{tech}</span>
                ))}

              </div>

              {/* Project Links */}
              <div className="project-card-footer">

                {project.github_url ? (

                  <a
                    href={project.github_url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Code2 size={16} />
                    GitHub
                    <ExternalLink size={13} />
                  </a>

                ) : (

                  <span className="project-no-link">
                    <Code2 size={16} />
                    No repository
                  </span>

                )}

                {project.live_demo_url && (
                  <a
                    href={project.live_demo_url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <ExternalLink size={15} />
                    Live Demo
                  </a>
                )}

              </div>

            </article>

          ))}

        </div>

      )}

      {/* Add / Edit Project Modal */}
      {showForm && (

        <div
          className="project-modal-overlay"
          onMouseDown={(e) => {
            if (
              e.target === e.currentTarget &&
              !saving
            ) {
              setShowForm(false);
            }
          }}
        >

          <div
            className="project-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
          >

            <div className="project-modal-header">

              <div>
                <h2 id="project-modal-title">
                  {editingId
                    ? "Edit Project"
                    : "Add New Project"}
                </h2>

                <p>
                  Add details to showcase your work.
                </p>
              </div>

              <button
                type="button"
                className="modal-close-button"
                disabled={saving}
                onClick={() => setShowForm(false)}
              >
                <X size={20} />
              </button>

            </div>

            <form
              className="project-form"
              onSubmit={handleSubmit}
            >

              <label>
                Project Name *

                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. ProjectMatch AI"
                  minLength={2}
                  maxLength={100}
                  required
                />
              </label>

              <label>
                Description *

                <textarea
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe what your project does..."
                  minLength={10}
                  maxLength={1000}
                  rows={4}
                  required
                />
              </label>

              <label>
                Category *

                <select
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  required
                >
                  <option>Web Development</option>
                  <option>AI / Machine Learning</option>
                  <option>Data Science</option>
                  <option>Mobile Development</option>
                  <option>Desktop Application</option>
                  <option>Other</option>
                </select>
              </label>

              <label>
                Technologies *

                <input
                  name="technologies"
                  value={form.technologies}
                  onChange={handleChange}
                  placeholder="Python, React, MongoDB"
                  required
                />

                <small>
                  Separate technologies with commas.
                </small>
              </label>

              <label>
                GitHub Repository URL

                <input
                  name="github_url"
                  type="url"
                  value={form.github_url}
                  onChange={handleChange}
                  placeholder="https://github.com/username/project"
                />
              </label>

              <label>
                Live Demo URL

                <input
                  name="live_demo_url"
                  type="url"
                  value={form.live_demo_url}
                  onChange={handleChange}
                  placeholder="https://your-project.com"
                />
              </label>

              {error && (
                <div
                  className="projects-error"
                  role="alert"
                >
                  {error}
                </div>
              )}

              <div className="project-form-actions">

                <button
                  type="button"
                  className="project-cancel-button"
                  disabled={saving}
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="projects-add-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Save Changes"
                    : "Add Project"}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}

export default MyProjects;
