
import { useCallback, useEffect, useState } from "react";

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
  Trash2,
  Download,
} from "lucide-react";


import {
  getJobAnalysisHistory,
  getJobAnalysisDetails,
  deleteJobAnalysis,
} from "../services/jobService";

import "./MatchResults.css";

function MatchResults() {
  const [history, setHistory] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  const [results, setResults] = useState(null);

  const [loadingHistory, setLoadingHistory] = useState(true);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [downloadingPDF, setDownloadingPDF] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Load saved analysis history
  const loadHistory = useCallback(async () => {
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
  }, []);

  // Load history when the component mounts
  useEffect(() => {
    const timer = setTimeout(() => {
      loadHistory();
    }, 0);

    return () => clearTimeout(timer);
  }, [loadHistory]);

  // Load complete details when an analysis is selected
  useEffect(() => {
    let cancelled = false;

    const loadDetails = async () => {
      if (!selectedId) {
        setResults(null);
        setLoadingDetails(false);
        return;
      }

     try {
  setLoadingDetails(true);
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

    const timer = setTimeout(() => {
      loadDetails();
    }, 0);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [selectedId]);

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleString();
  };

  // Delete a saved analysis
  const handleDelete = async (analysisId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this saved analysis? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
      setDeletingId(analysisId);
      setError("");
      setSuccess("");

      await deleteJobAnalysis(analysisId);

      const updatedHistory = history.filter(
        (item) => item.analysis_id !== analysisId
      );

      setHistory(updatedHistory);

      if (selectedId === analysisId) {
        const nextAnalysis = updatedHistory[0];

        if (nextAnalysis) {
          setSelectedId(nextAnalysis.analysis_id);
        } else {
          setSelectedId("");
          setResults(null);
        }
      }

      setSuccess("Analysis deleted successfully.");
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to delete this analysis. Please try again."
      );
    } finally {
      setDeletingId("");
    }
  };

  // PDF helper: add a new page when space is insufficient
  const ensurePDFSpace = (doc, y, requiredSpace = 20) => {
    if (y + requiredSpace > 275) {
      doc.addPage();
      return 22;
    }

    return y;
  };

  const addPDFSectionTitle = (doc, title, y) => {
    y = ensurePDFSpace(doc, y, 18);

    doc.setFillColor(238, 242, 255);
    doc.roundedRect(14, y, 182, 10, 2, 2, "F");

    doc.setTextColor(55, 65, 120);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text(title, 19, y + 6.7);

    return y + 16;
  };

  const addPDFParagraph = (doc, text, y, options = {}) => {
    const {
      fontSize = 9,
      color = [71, 85, 105],
      bold = false,
      lineHeight = 5,
    } = options;

    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(fontSize);
    doc.setTextColor(...color);

    const lines = doc.splitTextToSize(
      String(text || ""),
      176
    );

    for (const line of lines) {
      y = ensurePDFSpace(doc, y, lineHeight + 2);
      doc.text(line, 16, y);
      y += lineHeight;
    }

    return y + 2;
  };

  const addPDFSkillChips = (doc, skills, y, type) => {
    if (!skills || skills.length === 0) {
      return addPDFParagraph(
        doc,
        "No skills in this category.",
        y
      );
    }

    const color =
      type === "matched"
        ? [220, 252, 231]
        : [254, 243, 199];

    const textColor =
      type === "matched"
        ? [4, 120, 87]
        : [180, 83, 9];

    let x = 16;
    const rowHeight = 9;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);

    skills.forEach((skill) => {
      const label = String(skill);
      const chipWidth = doc.getTextWidth(label) + 10;

      if (x + chipWidth > 195) {
        x = 16;
        y += rowHeight + 3;
        y = ensurePDFSpace(doc, y, rowHeight + 4);
      }

      doc.setFillColor(...color);
      doc.roundedRect(
        x,
        y - 5,
        chipWidth,
        rowHeight,
        2,
        2,
        "F"
      );

      doc.setTextColor(...textColor);
      doc.text(label, x + 5, y + 1);

      x += chipWidth + 4;
    });

    return y + rowHeight + 7;
  };

  // Generate professional PDF report
  const downloadPDF = async () => {
    if (!results) return;

    try {
  setDownloadingPDF(true);

  // Load jsPDF only when the user requests a PDF export
  const { default: jsPDF } = await import("jspdf");

  const doc = new jsPDF("p", "mm", "a4");
      const pageWidth = 210;
      const margin = 16;
      let y = 20;

      const safeScore = Math.min(
        100,
        Math.max(0, Number(results.portfolio_skill_match) || 0)
      );

      // Header
      doc.setFillColor(37, 99, 235);
      doc.rect(0, 0, pageWidth, 43, "F");

      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(19);
      doc.text("ProjectMatch AI", margin, 18);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.text(
        "SMART PROJECT PORTFOLIO & JOB MATCHING PLATFORM",
        margin,
        25
      );

      doc.setFont("helvetica", "bold");
      doc.setFontSize(15);
      doc.text("Job Compatibility Report", margin, 36);

      y = 55;

      // Report information
      doc.setTextColor(30, 41, 59);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text("Analysis Overview", margin, y);

      y += 9;

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(100, 116, 139);

      doc.text(
        `Generated: ${new Date().toLocaleString()}`,
        margin,
        y
      );

      y += 6;

      doc.text(
        `Analysis date: ${formatDate(results.analyzed_at)}`,
        margin,
        y
      );

      y += 13;

      // Main score card
      doc.setFillColor(245, 247, 255);
      doc.roundedRect(14, y, 182, 31, 3, 3, "F");

      doc.setTextColor(79, 70, 229);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(10);
      doc.text("OVERALL PORTFOLIO SKILL MATCH", 20, y + 9);

      doc.setFontSize(22);
      doc.text(`${safeScore.toFixed(2)}%`, 20, y + 23);

      doc.setFillColor(224, 231, 255);
      doc.roundedRect(105, y + 14, 80, 5, 2, 2, "F");

      doc.setFillColor(79, 70, 229);
      doc.roundedRect(
        105,
        y + 14,
        (80 * safeScore) / 100,
        5,
        2,
        2,
        "F"
      );

      y += 42;

      // Summary cards
      const summaryCards = [
        {
          label: "Projects Analyzed",
          value: results.total_projects_analyzed || 0,
        },
        {
          label: "Required Skills",
          value: results.total_job_skills || 0,
        },
        {
          label: "Matched Skills",
          value: (results.matched_portfolio_skills || []).length,
        },
      ];

      const cardWidth = 57;

      summaryCards.forEach((card, index) => {
        const x = 14 + index * 61;

        doc.setDrawColor(226, 232, 240);
        doc.setFillColor(255, 255, 255);
        doc.roundedRect(x, y, cardWidth, 24, 2, 2, "FD");

        doc.setTextColor(100, 116, 139);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(7);
        doc.text(card.label, x + 4, y + 8);

        doc.setTextColor(30, 41, 59);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(15);
        doc.text(String(card.value), x + 4, y + 18);
      });

      y += 34;

      // Job description
      y = addPDFSectionTitle(
        doc,
        "JOB DESCRIPTION",
        y
      );

      y = addPDFParagraph(
        doc,
        results.job_description,
        y,
        { fontSize: 8.5, lineHeight: 4.5 }
      );

      // Matched skills
      y = addPDFSectionTitle(
        doc,
        "MATCHED PORTFOLIO SKILLS",
        y + 3
      );

      y = addPDFSkillChips(
        doc,
        results.matched_portfolio_skills || [],
        y,
        "matched"
      );

      // Missing skills
      y = addPDFSectionTitle(
        doc,
        "SKILLS TO IMPROVE",
        y + 2
      );

      y = addPDFSkillChips(
        doc,
        results.missing_portfolio_skills || [],
        y,
        "missing"
      );

      // Project-wise results
      y = addPDFSectionTitle(
        doc,
        "PROJECT-WISE MATCH RESULTS",
        y + 3
      );

      const projects = results.project_results || [];

      if (projects.length === 0) {
        y = addPDFParagraph(
          doc,
          "No project-wise results available.",
          y
        );
      }

      projects.forEach((project, index) => {
        y = ensurePDFSpace(doc, y, 42);

        doc.setDrawColor(226, 232, 240);
        doc.setFillColor(250, 251, 255);
        doc.roundedRect(14, y, 182, 36, 2, 2, "FD");

        doc.setTextColor(30, 41, 59);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9);

        doc.text(
          `${index + 1}. ${String(
            project.project_name || "Untitled Project"
          ).slice(0, 75)}`,
          19,
          y + 8
        );

        doc.setTextColor(79, 70, 229);
        doc.setFontSize(12);
        doc.text(
          `${Number(project.match_score || 0).toFixed(2)}%`,
          190,
          y + 8,
          { align: "right" }
        );

        doc.setTextColor(100, 116, 139);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(7.5);

        doc.text(
          `Category: ${project.category || "Uncategorized"}`,
          19,
          y + 15
        );

        doc.text(
          `Text similarity: ${project.text_similarity || 0}%`,
          19,
          y + 21
        );

        doc.text(
          `Skill match: ${project.skill_match_percentage || 0}%`,
          105,
          y + 21
        );

        doc.setFillColor(226, 232, 240);
        doc.roundedRect(19, y + 26, 165, 3, 1, 1, "F");

        doc.setFillColor(79, 70, 229);
        doc.roundedRect(
          19,
          y + 26,
          (165 *
            Math.min(
              100,
              Math.max(0, Number(project.match_score) || 0)
            )) /
            100,
          3,
          1,
          1,
          "F"
        );

        y += 43;

        if (project.matched_skills?.length) {
          y = addPDFParagraph(
            doc,
            `Matched: ${project.matched_skills.join(", ")}`,
            y,
            { fontSize: 7.5, lineHeight: 4 }
          );
        }

        if (project.missing_skills?.length) {
          y = addPDFParagraph(
            doc,
            `Missing: ${project.missing_skills.join(", ")}`,
            y,
            { fontSize: 7.5, lineHeight: 4 }
          );
        }

        y += 3;
      });

      // Disclaimer
      y = addPDFSectionTitle(
        doc,
        "IMPORTANT NOTE",
        y + 3
      );

      addPDFParagraph(
        doc,
        "These AI-assisted scores are estimates based on text similarity and detected skills. They help identify portfolio strengths and improvement areas but do not guarantee job selection.",
        y,
        { fontSize: 8, lineHeight: 4.5 }
      );

      // Footer and page numbers
      const totalPages = doc.internal.getNumberOfPages();

      for (let page = 1; page <= totalPages; page++) {
        doc.setPage(page);

        doc.setDrawColor(226, 232, 240);
        doc.line(14, 285, 196, 285);

        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184);

        doc.text(
          "ProjectMatch AI | Job Compatibility Report",
          14,
          291
        );

        doc.text(
          `Page ${page} of ${totalPages}`,
          196,
          291,
          { align: "right" }
        );
      }

      doc.save("ProjectMatch_AI_Match_Report.pdf");
    } catch (err) {
      console.error("PDF generation error:", err);
      setError("Unable to generate the PDF. Please try again.");
    } finally {
      setDownloadingPDF(false);
    }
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

      {error && (
        <div className="match-error">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="match-success">
          <CheckCircle2 size={18} />
          <span>{success}</span>
        </div>
      )}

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

      {history.length > 0 && (
        <div className="match-workspace">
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
                <div
                  key={item.analysis_id}
                  className={`match-history-item ${
                    selectedId === item.analysis_id ? "active" : ""
                  }`}
                >
                  <button
                    type="button"
                    className="match-history-select"
                    onClick={() => setSelectedId(item.analysis_id)}
                  >
                    <div className="match-history-item-icon">
                      <BriefcaseBusiness size={18} />
                    </div>

                    <div className="match-history-item-content">
                      <strong>
                        {item.job_description.slice(0, 65)}
                        {item.job_description.length > 65 ? "..." : ""}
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

                  <button
                    type="button"
                    className="match-delete-button"
                    title="Delete this analysis"
                    aria-label="Delete this saved analysis"
                    disabled={deletingId === item.analysis_id}
                    onClick={() => handleDelete(item.analysis_id)}
                  >
                    {deletingId === item.analysis_id ? (
                      <LoaderCircle
                        size={16}
                        className="match-spinner"
                      />
                    ) : (
                      <Trash2 size={16} />
                    )}
                  </button>
                </div>
              ))}
            </div>
          </aside>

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

                  <button
                    type="button"
                    className="match-pdf-button"
                    onClick={downloadPDF}
                    disabled={downloadingPDF}
                  >
                    {downloadingPDF ? (
                      <LoaderCircle
                        size={15}
                        className="match-spinner"
                      />
                    ) : (
                      <Download size={15} />
                    )}
                    {downloadingPDF
                      ? "Generating..."
                      : "Download PDF"}
                  </button>
                </div>

                <div className="match-summary-grid">
                  <div className="match-summary-card">
                    <div className="match-summary-icon purple">
                      <Target size={20} />
                    </div>

                    <span>Portfolio Skill Match</span>
                    <strong>{results.portfolio_skill_match}%</strong>
                    <small>Overall skill coverage</small>
                  </div>

                  <div className="match-summary-card">
                    <div className="match-summary-icon blue">
                      <BriefcaseBusiness size={20} />
                    </div>

                    <span>Projects Analyzed</span>
                    <strong>{results.total_projects_analyzed}</strong>
                    <small>Portfolio projects</small>
                  </div>

                  <div className="match-summary-card">
                    <div className="match-summary-icon green">
                      <Code2 size={20} />
                    </div>

                    <span>Required Skills</span>
                    <strong>{results.total_job_skills}</strong>
                    <small>Identified in job description</small>
                  </div>
                </div>

                <div className="match-detail-card">
                  <h3>
                    <FileSearch size={18} />
                    Job Description
                  </h3>

                  <p className="match-job-description">
                    {results.job_description}
                  </p>
                </div>

                <div className="match-skill-grid">
                  <div className="match-detail-card">
                    <h3>
                      <CheckCircle2 size={18} />
                      Matched Skills
                    </h3>

                    <div className="match-skill-chips">
                      {results.matched_portfolio_skills?.length > 0 ? (
                        results.matched_portfolio_skills.map((skill) => (
                          <span
                            className="match-skill-chip matched"
                            key={skill}
                          >
                            <CheckCircle2 size={13} />
                            {skill}
                          </span>
                        ))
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
                        results.missing_portfolio_skills.map((skill) => (
                          <span
                            className="match-skill-chip missing"
                            key={skill}
                          >
                            <AlertCircle size={13} />
                            {skill}
                          </span>
                        ))
                      ) : (
                        <p className="match-muted">
                          No missing skills identified.
                        </p>
                      )}
                    </div>
                  </div>
                </div>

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
                            <span>
                              {project.category || "Uncategorized"}
                            </span>
                          </div>

                          <div className="match-project-score">
                            <strong>{project.match_score}%</strong>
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
