
import { useState } from "react";

import {
  FileSearch,
  Sparkles,
  Target,
  BriefcaseBusiness,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  Code2,
} from "lucide-react";

import { analyzeJob } from "../services/jobService";
import api from "../services/api";

import "./JobAnalyzer.css";

function JobAnalyzer() {
  const [jobDescription, setJobDescription] = useState("");
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAnalyze = async () => {
    if (jobDescription.trim().length < 30) {
      setError("Please enter a job description containing at least 30 characters.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setResults(null);

      const data = await analyzeJob(jobDescription.trim());

      // Show the analysis results immediately.
      setResults(data);

      // Create a notification after a successful job analysis.
      // Notification failures should not affect the analysis results.
      try {
        await api.post("/api/notifications/", {
          title: "Job Analysis Completed",
          message:
            "Your job description analysis has been completed successfully.",
          type: "job_analysis",
        });

        // Create a separate skill-gap alert when missing skills are found.
        const missingSkills = data.missing_portfolio_skills || [];

        if (missingSkills.length > 0) {
          await api.post("/api/notifications/", {
            title: "Skill Gap Alert",
            message: `Your analysis identified ${missingSkills.length} skill${
              missingSkills.length === 1 ? "" : "s"
            } to improve: ${missingSkills.join(", ")}.`,
            type: "skill_gap",
          });
        }
      } catch (notificationError) {
        console.error(
          "Analysis completed, but notification creation failed:",
          notificationError
        );
      }
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to analyze the job description. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="job-analyzer-page">

      {/* Page Heading */}
      <section className="analyzer-heading">
        <div>
          <div className="analyzer-eyebrow">
            <Sparkles size={15} />
            AI-POWERED CAREER TOOL
          </div>

          <h1>Job Description Analyzer</h1>

          <p>
            Discover how well your projects match a job opportunity
            and identify the skills you need to improve.
          </p>
        </div>
      </section>

      {/* Job Description Input */}
      <section className="analyzer-input-panel">

        <div className="analyzer-panel-heading">
          <div className="analyzer-heading-icon">
            <FileSearch size={21} />
          </div>

          <div>
            <h2>Enter Job Description</h2>
            <p>
              Paste the job description you want to analyze.
            </p>
          </div>
        </div>

        <label htmlFor="job-description">
          Job Description
        </label>

        <textarea
          id="job-description"
          value={jobDescription}
          onChange={(event) => setJobDescription(event.target.value)}
          placeholder="Example: We are looking for a Python developer with experience in React, FastAPI, MongoDB, machine learning, Pandas, NumPy, REST APIs and Git..."
          rows={9}
          disabled={loading}
        />

        <div className="analyzer-input-footer">
          <span>
            {jobDescription.length} characters
          </span>

          <button
            type="button"
            className="analyze-button"
            onClick={handleAnalyze}
            disabled={loading}
          >
            {loading ? (
              <>
                <LoaderCircle size={18} className="analyzer-spinner" />
                Analyzing...
              </>
            ) : (
              <>
                <Sparkles size={18} />
                Analyze Job
              </>
            )}
          </button>
        </div>

        {error && (
          <div className="analyzer-error">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

      </section>

      {/* Analysis Results */}
      {results && (
        <section className="analyzer-results">

          <div className="results-heading">
            <div>
              <div className="analyzer-eyebrow">
                <CheckCircle2 size={15} />
                ANALYSIS COMPLETED
              </div>

              <h2>Your Matching Results</h2>

              <p>
                Here's how your portfolio compares with this job.
              </p>
            </div>
          </div>

          {/* Summary Cards */}
          <div className="analyzer-stats">

            <div className="analyzer-stat-card">
              <div className="analyzer-stat-icon purple">
                <Target size={21} />
              </div>

              <span>Portfolio Skill Match</span>

              <strong>
                {results.portfolio_skill_match}%
              </strong>

              <small>Overall skill coverage</small>
            </div>

            <div className="analyzer-stat-card">
              <div className="analyzer-stat-icon blue">
                <BriefcaseBusiness size={21} />
              </div>

              <span>Projects Analyzed</span>

              <strong>
                {results.total_projects_analyzed}
              </strong>

              <small>Your portfolio projects</small>
            </div>

            <div className="analyzer-stat-card">
              <div className="analyzer-stat-icon green">
                <Code2 size={21} />
              </div>

              <span>Skills Identified</span>

              <strong>
                {results.total_job_skills}
              </strong>

              <small>Skills found in job description</small>
            </div>

          </div>

          {/* Skills Overview */}
          <div className="analyzer-results-grid">

            <div className="analyzer-result-panel">
              <div className="analyzer-panel-heading">
                <div>
                  <h3>Matched Skills</h3>
                  <p>Skills already present in your portfolio.</p>
                </div>
              </div>

              <div className="skill-chip-list">
                {results.matched_portfolio_skills.length > 0 ? (
                  results.matched_portfolio_skills.map((skill) => (
                    <span className="skill-chip matched" key={skill}>
                      <CheckCircle2 size={14} />
                      {skill}
                    </span>
                  ))
                ) : (
                  <p className="empty-skill-message">
                    No matching skills found yet.
                  </p>
                )}
              </div>
            </div>

            <div className="analyzer-result-panel">
              <div className="analyzer-panel-heading">
                <div>
                  <h3>Missing Skills</h3>
                  <p>Skills you should consider improving.</p>
                </div>
              </div>

              <div className="skill-chip-list">
                {results.missing_portfolio_skills.length > 0 ? (
                  results.missing_portfolio_skills.map((skill) => (
                    <span className="skill-chip missing" key={skill}>
                      <AlertCircle size={14} />
                      {skill}
                    </span>
                  ))
                ) : (
                  <p className="empty-skill-message">
                    Great! No missing skills identified.
                  </p>
                )}
              </div>
            </div>

          </div>

          {/* Project-wise Results */}
          <div className="analyzer-result-panel project-match-panel">

            <div className="analyzer-panel-heading">
              <div>
                <h3>Project-wise Match Results</h3>
                <p>
                  See how each project matches the job description.
                </p>
              </div>
            </div>

            <div className="project-match-list">

              {results.project_results.map((project) => (
                <div
                  className="project-match-card"
                  key={project.project_id}
                >

                  <div className="project-match-top">
                    <div className="project-match-icon">
                      <Code2 size={20} />
                    </div>

                    <div className="project-match-info">
                      <h4>{project.project_name}</h4>
                      <span>{project.category}</span>
                    </div>

                    <div className="project-match-score">
                      <strong>{project.match_score}%</strong>
                      <span>Match Score</span>
                    </div>
                  </div>

                  <div className="match-progress-track">
                    <div
                      className="match-progress-fill"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.max(0, project.match_score)
                        )}%`,
                      }}
                    />
                  </div>

                  <div className="project-match-details">
                    <span>
                      Text Similarity: {project.text_similarity}%
                    </span>

                    <span>
                      Skill Match: {project.skill_match_percentage}%
                    </span>
                  </div>

                  <div className="project-skills-section">
                    <strong>Matched Skills</strong>

                    <div className="skill-chip-list">
                      {project.matched_skills.length > 0 ? (
                        project.matched_skills.map((skill) => (
                          <span
                            className="skill-chip matched"
                            key={skill}
                          >
                            {skill}
                          </span>
                        ))
                      ) : (
                        <span className="empty-skill-message">
                          No matching skills
                        </span>
                      )}
                    </div>
                  </div>

                </div>
              ))}

            </div>
          </div>

          <div className="analyzer-disclaimer">
            <Sparkles size={17} />
            <p>
              These scores are AI-assisted estimates based on
              text similarity and detected skills. They are
              intended to guide portfolio improvement, not
              guarantee job selection.
            </p>
          </div>

        </section>
      )}

    </div>
  );
}

export default JobAnalyzer;
