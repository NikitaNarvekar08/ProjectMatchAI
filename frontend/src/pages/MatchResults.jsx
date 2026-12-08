
import { useEffect, useState } from "react";

import {
  Target,
  BriefcaseBusiness,
  Code2,
  CheckCircle2,
  AlertCircle,
  Clock3,
  FileSearch,
  Sparkles,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

import {
  getJobAnalysisHistory,
  getJobAnalysisDetails,
} from "../services/jobService";

import "./MatchResults.css";

function MatchResults() {
  const [history, setHistory] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [results, setResults] = useState(null);

  const [loadingHistory, setLoadingHistory] = useState(true);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const [error, setError] = useState("");

  // Load saved analysis history
  const loadHistory = async () => {
    try {
      setLoadingHistory(true);
      setError("");

      const data = await getJobAnalysisHistory();

      const analyses = data.analyses || [];

      setHistory(analyses);

      if (analyses.length > 0) {
        setSelectedId((previousId) => {
          const stillExists = analyses.some(
            (item) => item.analysis_id === previousId
          );

          return stillExists
            ? previousId
            : analyses[0].analysis_id;
        });
      } else {
        setSelectedId("");
        setResults(null);
      }
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to load your saved analyses. Please try again."
      );
    } finally {
      setLoadingHistory(false);
    }
  };

  // Load history when page opens
  useEffect(() => {
    loadHistory();
  }, []);

  // Load complete details when an analysis is selected
  useEffect(() => {
    if (!selectedId) {
      setResults(null);
      return;
    }

    let cancelled = false;

    const loadDetails = async () => {
      try {
        setLoadingDetails(true);
        setError("");
        setResults(null);

        const data = await getJobAnalysisDetails(selectedId);

        if (!cancelled) {
          setResults(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.detail ||
            "Unable to load this analysis."
          );
        }
      } finally {
        if (!cancelled) {
          setLoadingDetails(false);
        }
      }
    };

    loadDetails();

    return () => {
      cancelled = true;
    };
  }, [selectedId]);

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleString();
  };

  if (loadingHistory) {
    return (
      <div className="match-results-page">
        <div className="match-state-card">
          <LoaderCircle className="match-spinner" size={28} />
          <h3>Loading your match results...</h3>
          <p>Fetching your saved job analyses.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="match-results-page">

      {/* Page Heading */}
      <section className="match-page-heading">
        <div>
          <div className="match-eyebrow">
            <Sparkles size={15} />
            AI-POWERED MATCHING
          </div>

          <h1>Match Results</h1>

          <p>
            Review your saved job analyses and explore
            how your projects match each opportunity.
          </p>
        </div>

        <button
          className="match-refresh-button"
          onClick={loadHistory}
          disabled={loadingHistory}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </section>

      {/* Error Message */}
      {error && (
        <div className="match-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* Empty State */}
      {!error && history.length === 0 && (
        <div className="match-state-card">
          <div className="match-empty-icon">
            <FileSearch size={30} />
          </div>

          <h2>No Match Results Yet</h2>

          <p>
            You haven't saved any job analyses yet.
            Visit Job Analyzer and analyze a job description
            to see your matching results here.
          </p>
        </div>
      )}

      {/* Results Workspace */}
      {history.length > 0 && (
        <div className="match-workspace">

          {/* Analysis History List */}
          <aside className="match-history-panel">

            <div className="match-history-heading">
              <div>
                <h2>Saved Analyses</h2>
                <p>
                  {history.length} analysis
                  {history.length !== 1 ? "es" : ""}
                </p>
              </div>
            </div>

            <div className="match-history-list">
              {history.map((item) => (
                <button
                  key={item.analysis_id}
                  type="button"
                  className={`match-history-item ${
                    selectedId === item.analysis_id
                      ? "active"
                      : ""
                  }`}
                  onClick={() =>
                    setSelectedId(item.analysis_id)
                  }
                >
                  <div className="match-history-item-icon">
                    <BriefcaseBusiness size={18} />
                  </div>

                  <div className="match-history-item-content">
                    <strong>
                      {item.job_description.slice(0, 65)}
                      {item.job_description.length > 65
                        ? "..."
                        : ""}
                    </strong>

                    <span>
                      <Clock3 size={12} />
                      {formatDate(item.analyzed_at)}
                    </span>

                    <div className="match-history-item-score">
                      {item.portfolio_skill_match}% portfolio match
                    </div>
                  </div>
                </button>
              ))}
            </div>

          </aside>

          {/* Selected Analysis Details */}
          <section className="match-details-panel">

            {loadingDetails && (
              <div className="match-state-card">
                <LoaderCircle
                  className="match-spinner"
                  size={28}
                />
                <h3>Loading analysis details...</h3>
              </div>
            )}

            {!loadingDetails && results && (
              <div className="match-details-content">

                {/* Analysis Heading */}
                <div className="match-detail-heading">
                  <div>
                    <div className="match-eyebrow">
                      <CheckCircle2 size={15} />
                      SAVED ANALYSIS
                    </div>

                    <h2>Job Compatibility Overview</h2>

                    <p>
                      Analyzed on {formatDate(results.analyzed_at)}
                    </p>
                  </div>
                </div>

                {/* Summary Cards */}
                <div className="match-summary-grid">

                  <div className="match-summary-card">
                    <div className="match-summary-icon purple">
                      <Target size={20} />
                    </div>

                    <span>Portfolio Skill Match</span>

                    <strong>
                      {results.portfolio_skill_match}%
                    </strong>

                    <small>Overall skill coverage</small>
                  </div>

                  <div className="match-summary-card">
                    <div className="match-summary-icon blue">
                      <BriefcaseBusiness size={20} />
                    </div>

                    <span>Projects Analyzed</span>

                    <strong>
                      {results.total_projects_analyzed}
                    </strong>

                    <small>Portfolio projects</small>
                  </div>

                  <div className="match-summary-card">
                    <div className="match-summary-icon green">
                      <Code2 size={20} />
                    </div>

                    <span>Required Skills</span>

                    <strong>
                      {results.total_job_skills}
                    </strong>

                    <small>Identified in job description</small>
                  </div>

                </div>

                {/* Original Job Description */}
                <div className="match-detail-card">
                  <h3>
                    <FileSearch size={18} />
                    Job Description
                  </h3>

                  <p className="match-job-description">
                    {results.job_description}
                  </p>
                </div>

                {/* Matched and Missing Skills */}
                <div className="match-skill-grid">

                  <div className="match-detail-card">
                    <h3>
                      <CheckCircle2 size={18} />
                      Matched Skills
                    </h3>

                    <div className="match-skill-chips">
                      {results.matched_portfolio_skills?.length > 0 ? (
                        results.matched_portfolio_skills.map(
                          (skill) => (
                            <span
                              className="match-skill-chip matched"
                              key={skill}
                            >
                              <CheckCircle2 size={13} />
                              {skill}
                            </span>
                          )
                        )
                      ) : (
                        <p className="match-muted">
                          No matching skills found.
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="match-detail-card">
                    <h3>
                      <AlertCircle size={18} />
                      Missing Skills
                    </h3>

                    <div className="match-skill-chips">
                      {results.missing_portfolio_skills?.length > 0 ? (
                        results.missing_portfolio_skills.map(
                          (skill) => (
                            <span
                              className="match-skill-chip missing"
                              key={skill}
                            >
                              <AlertCircle size={13} />
                              {skill}
                            </span>
                          )
                        )
                      ) : (
                        <p className="match-muted">
                          No missing skills identified.
                        </p>
                      )}
                    </div>
                  </div>

                </div>

                {/* Project-wise Results */}
                <div className="match-detail-card">

                  <div className="match-project-heading">
                    <div>
                      <h3>Project-wise Match Results</h3>
                      <p>
                        Compatibility scores for each portfolio project.
                      </p>
                    </div>
                  </div>

                  <div className="match-project-list">

                    {results.project_results?.map((project) => (
                      <article
                        className="match-project-card"
                        key={project.project_id}
                      >

                        <div className="match-project-top">
                          <div className="match-project-icon">
                            <Code2 size={19} />
                          </div>

                          <div className="match-project-info">
                            <h4>{project.project_name}</h4>
                            <span>{project.category || "Uncategorized"}</span>
                          </div>

                          <div className="match-project-score">
                            <strong>
                              {project.match_score}%
                            </strong>
                            <span>Match</span>
                          </div>
                        </div>

                        <div className="match-project-progress">
                          <div
                            style={{
                              width: `${Math.min(
                                100,
                                Math.max(0, project.match_score)
                              )}%`,
                            }}
                          />
                        </div>

                        <div className="match-project-metrics">
                          <span>
                            Text Similarity:
                            <strong>{project.text_similarity}%</strong>
                          </span>

                          <span>
                            Skill Match:
                            <strong>
                              {project.skill_match_percentage}%
                            </strong>
                          </span>
                        </div>

                        <div className="match-project-skills">
                          <strong>Matched Project Skills</strong>

                          <div className="match-skill-chips">
                            {project.matched_skills?.length > 0 ? (
                              project.matched_skills.map((skill) => (
                                <span
                                  className="match-skill-chip matched"
                                  key={skill}
                                >
                                  {skill}
                                </span>
                              ))
                            ) : (
                              <span className="match-muted">
                                No matching skills
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="match-project-skills">
                          <strong>Missing Project Skills</strong>

                          <div className="match-skill-chips">
                            {project.missing_skills?.length > 0 ? (
                              project.missing_skills.map((skill) => (
                                <span
                                  className="match-skill-chip missing"
                                  key={skill}
                                >
                                  {skill}
                                </span>
                              ))
                            ) : (
                              <span className="match-muted">
                                No missing skills
                              </span>
                            )}
                          </div>
                        </div>

                      </article>
                    ))}

                  </div>
                </div>

                {/* Disclaimer */}
                <div className="match-disclaimer">
                  <Sparkles size={17} />

                  <p>
                    These AI-assisted scores are estimates based
                    on text similarity and detected skills.
                    They help identify portfolio strengths and
                    improvement areas, but do not guarantee
                    job selection.
                  </p>
                </div>

              </div>
            )}

          </section>
        </div>
      )}
    </div>
  );
}

export default MatchResults;
