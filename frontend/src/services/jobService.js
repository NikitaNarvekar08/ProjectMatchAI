
import api from "./api";

// Send job description to FastAPI for analysis
export const analyzeJob = async (jobDescription) => {
  const response = await api.post("/api/jobs/analyze", {
    job_description: jobDescription,
  });

  return response.data;
};
