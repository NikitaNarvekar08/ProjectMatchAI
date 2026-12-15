
import { useCallback, useEffect, useState } from "react";
import {
  Target,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  BookOpen,
  RefreshCw,
} from "lucide-react";

import {
  getJobAnalysisHistory,
  getJobAnalysisDetails,
} from "../services/jobService";

import "./SkillGapAnalysis.css";

function SkillGapAnalysis() {
  const [history, setHistory] = useState([]);
  const [selectedAnalysis, setSelectedAnalysis] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load details for a selected analysis.
  const loadAnalysisDetails = useCallback(async (analysisId) => {
    try {
      setError("");
      setAnalysis(null);

      const data = await getJobAnalysisDetails(analysisId);
      setAnalysis(data);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load the selected analysis."
      );
    }
  }, []);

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

      if (records.length > 0) {
        const latestId = records[0].analysis_id;

        setSelectedAnalysis(latestId);
        await loadAnalysisDetails(latestId);
      } else {
        setAnalysis(null);
        setSelectedAnalysis("");
      }
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to load skill gap analysis. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [loadAnalysisDetails]);

  // Load history after the component mounts.
  useEffect(() => {
    const timer = setTimeout(() => {
      loadHistory();
    }, 0);

    return () => clearTimeout(timer);
  }, [loadHistory]);

  // Handle analysis selection.
  const handleAnalysisChange = async (event) => {
    const analysisId = event.target.value;

    setSelectedAnalysis(analysisId);

    if (analysisId) {
      await loadAnalysisDetails(analysisId);
    } else {
      setAnalysis(null);
    }
  };

  // Loading screen.
  if (loading) {
    return (
      <div className="skill-gap-page">
        <div className="skill-gap-loading">
          <RefreshCw className="spin-icon" size={24} />
          <p>Loading your skill analysis...</p>
        </div>
      </div>
    );
  }

  // Error screen.
  if (error) {
    return (
      <div className="skill-gap-page">
        <div className="skill-gap-error">
          <AlertCircle size={22} />
          <p>{error}</p>
          <button onClick={loadHistory}>Try Again</button>
        </div>
      </div>
    );
  }

  // Empty state.
  if (!history.length) {
    return (
      <div className="skill-gap-page">
        <div className="skill-gap-header">
          <div>
            <h1>Skill Gap Analysis</h1>
            <p>
              Identify the skills you need to improve for your career goals.
            </p>
          </div>

          <div className="skill-gap-header-icon">
            <Target size={28} />
          </div>
        </div>

        <div className="skill-gap-empty">
          <BookOpen size={42} />
          <h2>No Analysis Available</h2>
          <p>
            First analyze a job description in Job Analyzer. Your matched and
            missing skills will appear here.
          </p>
        </div>
      </div>
    );
  }

  const jobSkills = analysis?.job_skills || [];
  const matchedSkills = analysis?.matched_portfolio_skills || [];
  const missingSkills = analysis?.missing_portfolio_skills || [];

  const matchPercentage = Number(
    analysis?.portfolio_skill_match || 0
  );

  return (
    <div className="skill-gap-page">
      {/* PAGE HEADER */}
      <div className="skill-gap-header">
        <div>
          <h1>Skill Gap Analysis</h1>
          <p>
            Understand your current skills and identify areas to improve.
          </p>
        </div>

        <div className="skill-gap-header-icon">
          <Target size={28} />
        </div>
      </div>

      {/* ANALYSIS SELECTOR */}
      <div className="skill-gap-selector">
        <label htmlFor="analysis-select">
          Select Job Analysis
        </label>

        <select
          id="analysis-select"
          value={selectedAnalysis}
          onChange={handleAnalysisChange}
        >
          {history.map((item) => (
            <option
              key={item.analysis_id}
              value={item.analysis_id}
            >
              {item.job_description?.slice(0, 65) || "Job Analysis"}
            </option>
          ))}
        </select>
      </div>

      {/* ANALYSIS RESULTS */}
      {analysis && (
        <>
          {/* MATCH OVERVIEW */}
          <div className="skill-gap-overview">
            <div className="skill-gap-overview-icon">
              <TrendingUp size={25} />
            </div>

            <div className="skill-gap-overview-content">
              <h2>Portfolio Skill Match</h2>

              <p>
                Your portfolio covers {matchPercentage}% of the skills
                identified for this job.
              </p>

              <div className="skill-gap-progress">
                <div
                  className="skill-gap-progress-fill"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.max(0, matchPercentage)
                    )}%`,
                  }}
                />
              </div>
            </div>

            <div className="skill-gap-percentage">
              {matchPercentage}%
            </div>
          </div>

          {/* SKILL STATISTICS */}
          <div className="skill-gap-stats">
            <div className="skill-gap-stat-card">
              <div className="stat-icon blue">
                <Target size={22} />
              </div>

              <div>
                <h3>{jobSkills.length}</h3>
                <p>Required Skills</p>
              </div>
            </div>

            <div className="skill-gap-stat-card">
              <div className="stat-icon green">
                <CheckCircle size={22} />
              </div>

              <div>
                <h3>{matchedSkills.length}</h3>
                <p>Matched Skills</p>
              </div>
            </div>

            <div className="skill-gap-stat-card">
              <div className="stat-icon orange">
                <AlertCircle size={22} />
              </div>

              <div>
                <h3>{missingSkills.length}</h3>
                <p>Skills to Improve</p>
              </div>
            </div>
          </div>

          {/* SKILL LISTS */}
          <div className="skill-gap-lists">
            {/* MATCHED SKILLS */}
            <div className="skill-gap-card">
              <div className="skill-gap-card-heading">
                <CheckCircle size={21} />
                <h2>Matched Skills</h2>
              </div>

              <p className="skill-gap-card-description">
                Skills already found in your project portfolio.
              </p>

              <div className="skill-tags">
                {matchedSkills.length > 0 ? (
                  matchedSkills.map((skill, index) => (
                    <span
                      className="skill-tag matched"
                      key={index}
                    >
                      <CheckCircle size={14} />
                      {skill}
                    </span>
                  ))
                ) : (
                  <p>No matched skills found.</p>
                )}
              </div>
            </div>

            {/* MISSING SKILLS */}
            <div className="skill-gap-card">
              <div className="skill-gap-card-heading missing-heading">
                <AlertCircle size={21} />
                <h2>Missing Skills</h2>
              </div>

              <p className="skill-gap-card-description">
                Skills required for this job that were not found in your
                portfolio.
              </p>

              <div className="skill-tags">
                {missingSkills.length > 0 ? (
                  missingSkills.map((skill, index) => (
                    <span
                      className="skill-tag missing"
                      key={index}
                    >
                      <AlertCircle size={14} />
                      {skill}
                    </span>
                  ))
                ) : (
                  <p>No skill gaps found for this job analysis.</p>
                )}
              </div>
            </div>
          </div>

          {/* RECOMMENDATION */}
          <div className="skill-gap-tip">
            <BookOpen size={22} />

            <div>
              <h3>Recommended Next Step</h3>

              <p>
                Focus on learning and practising the missing skills. Build
                projects that demonstrate those skills and add them to your
                portfolio.
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default SkillGapAnalysis;
