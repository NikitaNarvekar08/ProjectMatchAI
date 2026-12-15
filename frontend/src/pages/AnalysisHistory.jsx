
import { useCallback, useEffect, useState } from "react";
import {
  History,
  Search,
  Target,
  CheckCircle,
  AlertCircle,
  Eye,
  RefreshCw,
  X,
} from "lucide-react";

import {
  getJobAnalysisHistory,
  getJobAnalysisDetails,
} from "../services/jobService";

import "./AnalysisHistory.css";

function AnalysisHistory() {
  const [history, setHistory] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedAnalysis, setSelectedAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [error, setError] = useState("");

  // Load saved analysis history.
  const loadHistory = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getJobAnalysisHistory();

      const records = Array.isArray(data)
        ? data
        : data.analyses || [];

      setHistory(records);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load analysis history."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Load history when the component mounts.
 useEffect(() => {
  const timer = setTimeout(() => {
    loadHistory();
  }, 0);

  return () => clearTimeout(timer);
}, [loadHistory]);

  // Open the details of a selected analysis.
  const openAnalysis = async (analysisId) => {
    try {
      setDetailsLoading(true);
      setError("");

      const data = await getJobAnalysisDetails(analysisId);
      setSelectedAnalysis(data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load analysis details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  // Filter history using the search term.
  const filteredHistory = history.filter((item) =>
    (item.job_description || "")
      .toLowerCase()
      .includes(searchTerm.toLowerCase())
  );

  // Format analysis date.
  const formatDate = (dateValue) => {
    if (!dateValue) return "Date unavailable";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return "Date unavailable";
    }

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Loading screen.
  if (loading) {
    return (
      <div className="analysis-history-page">
        <div className="history-message">
          <RefreshCw className="history-spin" size={25} />
          <p>Loading your analysis history...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="analysis-history-page">
      {/* PAGE HEADER */}
      <div className="history-header">
        <div>
          <h1>Analysis History</h1>
          <p>
            Review your previously analyzed job descriptions.
          </p>
        </div>

        <div className="history-header-icon">
          <History size={27} />
        </div>
      </div>

      {/* HISTORY SUMMARY */}
      <div className="history-summary">
        <div className="history-summary-icon">
          <Target size={23} />
        </div>

        <div>
          <h2>{history.length}</h2>
          <p>Total Job Analyses</p>
        </div>
      </div>

      {/* SEARCH */}
      <div className="history-search">
        <Search size={19} />

        <input
          type="text"
          placeholder="Search job descriptions..."
          value={searchTerm}
          onChange={(event) =>
            setSearchTerm(event.target.value)
          }
        />
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="history-error">
          <AlertCircle size={20} />
          <p>{error}</p>

          <button onClick={loadHistory}>
            Try Again
          </button>
        </div>
      )}

      {/* EMPTY STATE */}
      {!error && filteredHistory.length === 0 && (
        <div className="history-empty">
          <History size={40} />

          <h2>
            {history.length === 0
              ? "No Analysis History"
              : "No Results Found"}
          </h2>

          <p>
            {history.length === 0
              ? "Analyze a job description using Job Analyzer. Your saved analyses will appear here."
              : "Try searching with a different keyword."}
          </p>
        </div>
      )}

      {/* HISTORY TABLE */}
      {!error && filteredHistory.length > 0 && (
        <div className="history-table-wrapper">
          <table className="history-table">
            <thead>
              <tr>
                <th>Job Description</th>
                <th>Projects Analyzed</th>
                <th>Skill Match</th>
                <th>Analysis Date</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredHistory.map((item) => (
                <tr key={item.analysis_id}>
                  <td>
                    <div className="history-job-description">
                      {(item.job_description || "Job Analysis")
                        .slice(0, 75)}

                      {(item.job_description || "").length > 75
                        ? "..."
                        : ""}
                    </div>
                  </td>

                  <td>
                    {item.total_projects_analyzed ?? 0}
                  </td>

                  <td>
                    <span className="history-match">
                      {item.portfolio_skill_match ?? 0}%
                    </span>
                  </td>

                  <td>
                    {formatDate(item.analyzed_at)}
                  </td>

                  <td>
                    <button
                      className="history-view-button"
                      onClick={() =>
                        openAnalysis(item.analysis_id)
                      }
                    >
                      <Eye size={16} />
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* DETAILS LOADING */}
      {detailsLoading && (
        <div className="history-modal-backdrop">
          <div className="history-modal">
            <RefreshCw
              className="history-spin"
              size={25}
            />
            <p>Loading analysis details...</p>
          </div>
        </div>
      )}

      {/* ANALYSIS DETAILS MODAL */}
      {selectedAnalysis && (
        <div
          className="history-modal-backdrop"
          onClick={() => setSelectedAnalysis(null)}
        >
          <div
            className="history-modal"
            onClick={(event) => event.stopPropagation()}
          >
            {/* MODAL HEADER */}
            <div className="history-modal-header">
              <div>
                <h2>Analysis Details</h2>
                <p>
                  Review your job skill matching results.
                </p>
              </div>

              <button
                className="history-close-button"
                onClick={() => setSelectedAnalysis(null)}
              >
                <X size={21} />
              </button>
            </div>

            {/* MATCH SCORE */}
            <div className="history-detail-score">
              <Target size={22} />

              <div>
                <strong>
                  {selectedAnalysis.portfolio_skill_match ?? 0}%
                </strong>

                <span>Portfolio Skill Match</span>
              </div>
            </div>

            {/* MATCHED SKILLS */}
            <div className="history-detail-section">
              <h3>
                <CheckCircle size={18} />
                Matched Skills
              </h3>

              <div className="history-detail-tags">
                {(selectedAnalysis.matched_portfolio_skills || [])
                  .map((skill, index) => (
                    <span
                      className="history-detail-matched"
                      key={index}
                    >
                      {skill}
                    </span>
                  ))}

                {!selectedAnalysis.matched_portfolio_skills?.length && (
                  <p>No matched skills found.</p>
                )}
              </div>
            </div>

            {/* MISSING SKILLS */}
            <div className="history-detail-section">
              <h3>
                <AlertCircle size={18} />
                Missing Skills
              </h3>

              <div className="history-detail-tags">
                {(selectedAnalysis.missing_portfolio_skills || [])
                  .map((skill, index) => (
                    <span
                      className="history-detail-missing"
                      key={index}
                    >
                      {skill}
                    </span>
                  ))}

                {!selectedAnalysis.missing_portfolio_skills?.length && (
                  <p>No missing skills found.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AnalysisHistory;
