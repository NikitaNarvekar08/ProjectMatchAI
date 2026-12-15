
import api from "./api";

// Analyze a new job description
export const analyzeJob = async (jobDescription) => {
  const response = await api.post("/api/jobs/analyze", {
    job_description: jobDescription,
  });

  return response.data;
};

// Get all saved job analyses
export const getJobAnalysisHistory = async () => {
  const response = await api.get("/api/jobs/history");
  return response.data;
};

// Get complete details of one saved analysis
export const getJobAnalysisDetails = async (analysisId) => {
  const response = await api.get(`/api/jobs/history/${analysisId}`);
  return response.data;
};

// Delete one saved job analysis
export const deleteJobAnalysis = async (analysisId) => {
  const response = await api.delete(`/api/jobs/history/${analysisId}`);
  return response.data;
};
