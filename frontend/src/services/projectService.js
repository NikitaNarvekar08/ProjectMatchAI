
import api from "./api";

// Get all projects belonging to the logged-in user
export const getProjects = async () => {
  const response = await api.get("/api/projects/");
  return response.data;
};

// Add a new project
export const createProject = async (projectData) => {
  const response = await api.post(
    "/api/projects/",
    projectData
  );

  return response.data;
};

// Get a single project
export const getProject = async (projectId) => {
  const response = await api.get(
    `/api/projects/${projectId}`
  );

  return response.data;
};

// Update an existing project
export const updateProject = async (
  projectId,
  projectData
) => {
  const response = await api.put(
    `/api/projects/${projectId}`,
    projectData
  );

  return response.data;
};

// Delete a project
export const deleteProject = async (projectId) => {
  const response = await api.delete(
    `/api/projects/${projectId}`
  );

  return response.data;
};
