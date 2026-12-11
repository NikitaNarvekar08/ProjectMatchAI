
import { useEffect, useState } from "react";

import api from "../services/api";

import {
  FolderKanban,
  BriefcaseBusiness,
  Target,
  Brain,
  Plus,
  ArrowUpRight,
  FileSearch,
  Clock3,
  CheckCircle2,
  Sparkles,
  TrendingUp,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import Sidebar from "../components/dashboard/Sidebar";
import StatCard from "../components/dashboard/StatCard";
import MyProjects from "./MyProjects";
import JobAnalyzer from "./JobAnalyzer";
import MatchResults from "./MatchResults";
import SkillGapAnalysis from "./SkillGapAnalysis";
import AnalysisHistory from "./AnalysisHistory";
import Settings from "./Settings";

import "./Dashboard.css";

const CATEGORY_COLORS = [
  "#2563EB",
  "#8B5CF6",
  "#06B6D4",
  "#F59E0B",
  "#10B981",
  "#EC4899",
];

const pageDescriptions = {
  "Skill Gap Analysis":
    "Identify missing skills and discover what you need to improve.",
  "Analysis History":
    "Review your previous job description analyses and matching results.",
  Settings:
    "Manage your account preferences and ProjectMatch AI settings.",
};

// Format dates into readable time labels
const getTimeAgo = (dateValue) => {
  if (!dateValue) return "Recently";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return "Recently";

  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);

  if (seconds < 60) return "Just now";
  if (seconds < 3600) return `${Math.floor(seconds / 60)} minutes ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)} hours ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)} days ago`;

  return date.toLocaleDateString();
};

function Dashboard({ user, onLogout }) {
  const [activePage, setActivePage] = useState("Dashboard");

  // Dashboard data
  const [projects, setProjects] = useState([]);
  const [analyses, setAnalyses] = useState([]);

  // Loading and error states
  const [loading, setLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState("");

  // Fetch dashboard information whenever the Dashboard page is opened
  useEffect(() => {
    // Do not fetch dashboard data while another workspace page is open.
    if (activePage !== "Dashboard") {
      return;
    }

    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setDashboardError("");

        const [projectResponse, analysisResponse] =
          await Promise.all([
            api.get("/api/projects/"),
            api.get("/api/jobs/history"),
          ]);

        setProjects(projectResponse.data.projects || []);
        setAnalyses(analysisResponse.data.analyses || []);
      } catch (error) {
        console.error("Dashboard data error:", error);

        setDashboardError(
          error.response?.data?.detail ||
            "Unable to load dashboard data. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [activePage]);

  const username = user?.email?.split("@")[0] || "Developer";
  const userInitial = (user?.email?.[0] || "U").toUpperCase();

  // Total statistics
  const totalProjects = projects.length;
  const totalJobsAnalyzed = analyses.length;

  // Calculate average project match score across all analyses
  const allProjectScores = analyses.flatMap((analysis) =>
    (analysis.project_results || [])
      .map((result) => Number(result.match_score))
      .filter((score) => Number.isFinite(score))
  );

  const averageMatchScore =
    allProjectScores.length > 0
      ? Math.round(
          allProjectScores.reduce((total, score) => total + score, 0) /
            allProjectScores.length
        )
      : 0;

  // Get unique missing skills from the latest analysis
  const latestAnalysis = analyses[0];

  const skillsToImprove = [
    ...new Set(latestAnalysis?.missing_portfolio_skills || []),
  ];

  // Project category distribution
  const categoryCounts = {};

  projects.forEach((project) => {
    const category = project.category?.trim() || "Other";

    categoryCounts[category] = (categoryCounts[category] || 0) + 1;
  });

  const projectData = Object.entries(categoryCounts).map(
    ([name, value], index) => ({
      name,
      value,
      color: CATEGORY_COLORS[index % CATEGORY_COLORS.length],
    })
  );

  // Matching activity for the last seven days
  const lastSevenDays = [];

  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - i);

    const dayLabel = date.toLocaleDateString("en-US", {
      weekday: "short",
    });

    const matchingAnalyses = analyses.filter((analysis) => {
      const analysisDate = new Date(analysis.analyzed_at);

      return (
        !Number.isNaN(analysisDate.getTime()) &&
        analysisDate.toDateString() === date.toDateString()
      );
    });

    const scores = matchingAnalyses.flatMap((analysis) =>
      (analysis.project_results || [])
        .map((result) => Number(result.match_score))
        .filter((score) => Number.isFinite(score))
    );

    const averageScore =
      scores.length > 0
        ? Math.round(
            scores.reduce((total, score) => total + score, 0) /
              scores.length
          )
        : 0;

    lastSevenDays.push({
      name: dayLabel,
      score: averageScore,
    });
  }

  const hasMatchingActivity = lastSevenDays.some(
    (day) => day.score > 0
  );

  // Recent project and job analysis activities
  const projectActivities = projects.map((project) => ({
    title: project.name || "Untitled Project",
    description: "Project added to your portfolio",
    score: "New",
    date: project.created_at,
    type: "project",
  }));

  const analysisActivities = analyses.map((analysis) => {
    const bestMatch = (analysis.project_results || []).reduce(
      (best, current) =>
        Number(current.match_score || 0) >
        Number(best?.match_score || 0)
          ? current
          : best,
      null
    );

    return {
      title: bestMatch?.project_name || "Job Description Analysis",
      description: bestMatch
        ? "Matched with a job description"
        : "Job description analysis completed",
      score:
        bestMatch && Number.isFinite(Number(bestMatch.match_score))
          ? `${Math.round(Number(bestMatch.match_score))}%`
          : "Done",
      date: analysis.analyzed_at,
      type: "analysis",
    };
  });

  const activities = [...projectActivities, ...analysisActivities]
    .sort((a, b) => {
      return new Date(b.date || 0) - new Date(a.date || 0);
    })
    .slice(0, 4)
    .map((activity, index) => ({
      ...activity,
      id: `${activity.type}-${index}`,
      time: getTimeAgo(activity.date),
    }));

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        onLogout={onLogout}
        user={user}
      />

      {/* Main Dashboard */}
      <main className="dashboard-main">
        {/* Header */}
        <header className="dashboard-header">
          <div className="dashboard-search">
            <FileSearch size={18} />

            <input
              type="text"
              placeholder="Search projects, skills, jobs..."
            />

            <kbd>Ctrl K</kbd>
          </div>

          <div className="dashboard-header-user">
            <div className="header-user-info">
              <strong>{username}</strong>
              <span>Developer Account</span>
            </div>

            <div className="header-avatar">{userInitial}</div>
          </div>
        </header>

        {/* Main Content */}
        <div className="dashboard-content">
          {activePage === "Dashboard" ? (
            <>
              {/* Welcome Section */}
              <section className="dashboard-welcome">
                <div>
                  <div className="welcome-label">
                    <Sparkles size={15} />
                    YOUR CAREER WORKSPACE
                  </div>

                  <h1>Welcome back, {username}!</h1>

                  <p>
                    Here's what's happening with your
                    projects and opportunities.
                  </p>
                </div>

                <button
                  className="dashboard-primary-button"
                  onClick={() => setActivePage("My Projects")}
                >
                  <Plus size={18} />
                  Add New Project
                </button>
              </section>

              {/* Loading and Error Messages */}
              {loading ? (
                <div className="dashboard-panel" style={{ padding: "30px" }}>
                  Loading your dashboard data...
                </div>
              ) : dashboardError ? (
                <div
                  className="dashboard-panel"
                  style={{
                    padding: "20px",
                    color: "#DC2626",
                  }}
                >
                  {dashboardError}
                </div>
              ) : (
                <>
                  {/* Statistics Cards */}
                  <section className="dashboard-stats">
                    <StatCard
                      title="Total Projects"
                      value={totalProjects}
                      change="Saved projects"
                      description="in your portfolio"
                      icon={FolderKanban}
                      color="blue"
                    />

                    <StatCard
                      title="Jobs Analyzed"
                      value={totalJobsAnalyzed}
                      change="Total analyses"
                      description="saved in history"
                      icon={BriefcaseBusiness}
                      color="purple"
                    />

                    <StatCard
                      title="Average Match Score"
                      value={`${averageMatchScore}%`}
                      change="Overall average"
                      description="across project matches"
                      icon={Target}
                      color="green"
                    />

                    <StatCard
                      title="Skills to Improve"
                      value={skillsToImprove.length}
                      change="Latest analysis"
                      description="identified skill gaps"
                      icon={Brain}
                      color="orange"
                    />
                  </section>

                  {/* Charts Section */}
                  <section className="dashboard-chart-grid">
                    {/* Matching Activity */}
                    <div className="dashboard-panel">
                      <div className="panel-heading">
                        <div>
                          <h3>Matching Activity</h3>
                          <p>
                            Your job matching performance this week
                          </p>
                        </div>

                        <span className="panel-period">
                          Last 7 days
                        </span>
                      </div>

                      <div className="chart-container">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={lastSevenDays}>
                            <CartesianGrid
                              strokeDasharray="3 3"
                              vertical={false}
                            />

                            <XAxis
                              dataKey="name"
                              axisLine={false}
                              tickLine={false}
                            />

                            <YAxis
                              domain={[0, 100]}
                              axisLine={false}
                              tickLine={false}
                            />

                            <Tooltip />

                            <Bar
                              dataKey="score"
                              fill="#4F46E5"
                              radius={[6, 6, 0, 0]}
                              barSize={28}
                            />
                          </BarChart>
                        </ResponsiveContainer>

                        {!hasMatchingActivity && (
                          <p
                            style={{
                              textAlign: "center",
                              color: "#64748b",
                              fontSize: "13px",
                              marginTop: "8px",
                            }}
                          >
                            Complete a job analysis to see matching activity.
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Project Categories */}
                    <div className="dashboard-panel">
                      <div className="panel-heading">
                        <div>
                          <h3>Project Categories</h3>
                          <p>Your portfolio distribution</p>
                        </div>
                      </div>

                      <div className="category-chart">
                        {projectData.length > 0 ? (
                          <>
                            <ResponsiveContainer width="100%" height="100%">
                              <PieChart>
                                <Pie
                                  data={projectData}
                                  dataKey="value"
                                  nameKey="name"
                                  innerRadius={55}
                                  outerRadius={82}
                                  paddingAngle={4}
                                >
                                  {projectData.map((entry) => (
                                    <Cell
                                      key={entry.name}
                                      fill={entry.color}
                                    />
                                  ))}
                                </Pie>

                                <Tooltip />
                              </PieChart>
                            </ResponsiveContainer>

                            <div className="category-legend">
                              {projectData.map((item) => (
                                <div
                                  className="legend-item"
                                  key={item.name}
                                >
                                  <span
                                    className="legend-dot"
                                    style={{
                                      background: item.color,
                                    }}
                                  />

                                  <span>{item.name}</span>
                                  <strong>{item.value}</strong>
                                </div>
                              ))}
                            </div>
                          </>
                        ) : (
                          <p style={{ color: "#64748b", padding: "20px" }}>
                            Add projects to see your category distribution.
                          </p>
                        )}
                      </div>
                    </div>
                  </section>

                  {/* Recent Activity and Quick Actions */}
                  <section className="dashboard-bottom-grid">
                    {/* Recent Activity */}
                    <div className="dashboard-panel activity-panel">
                      <div className="panel-heading">
                        <div>
                          <h3>Recent Activity</h3>
                          <p>
                            Your latest project updates and analysis
                          </p>
                        </div>

                        <button
                          className="view-all-button"
                          onClick={() =>
                            setActivePage("Analysis History")
                          }
                        >
                          View all
                          <ArrowUpRight size={15} />
                        </button>
                      </div>

                      <div className="activity-list">
                        {activities.length > 0 ? (
                          activities.map((activity) => (
                            <div
                              className="activity-item"
                              key={activity.id}
                            >
                              <div className="activity-icon">
                                <CheckCircle2 size={19} />
                              </div>

                              <div className="activity-description">
                                <strong>{activity.title}</strong>
                                <span>{activity.description}</span>
                              </div>

                              <strong className="activity-score">
                                {activity.score}
                              </strong>

                              <span className="activity-time">
                                <Clock3 size={13} />
                                {activity.time}
                              </span>
                            </div>
                          ))
                        ) : (
                          <p style={{ color: "#64748b", padding: "15px" }}>
                            No recent activity. Add a project or analyze a job
                            description to get started.
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="dashboard-panel quick-actions-panel">
                      <div className="panel-heading">
                        <div>
                          <h3>Quick Actions</h3>
                          <p>What would you like to do?</p>
                        </div>
                      </div>

                      <button
                        className="quick-action"
                        onClick={() => setActivePage("My Projects")}
                      >
                        <div className="quick-action-icon blue">
                          <Plus size={19} />
                        </div>

                        <div>
                          <strong>Add a Project</strong>
                          <span>Expand your portfolio</span>
                        </div>

                        <ArrowUpRight size={17} />
                      </button>

                      <button
                        className="quick-action"
                        onClick={() => setActivePage("Job Analyzer")}
                      >
                        <div className="quick-action-icon purple">
                          <FileSearch size={19} />
                        </div>

                        <div>
                          <strong>Analyze Job Description</strong>
                          <span>Discover your job match</span>
                        </div>

                        <ArrowUpRight size={17} />
                      </button>

                      <button
                        className="quick-action"
                        onClick={() =>
                          setActivePage("Skill Gap Analysis")
                        }
                      >
                        <div className="quick-action-icon green">
                          <TrendingUp size={19} />
                        </div>

                        <div>
                          <strong>Explore Skill Gaps</strong>
                          <span>Find areas to improve</span>
                        </div>

                        <ArrowUpRight size={17} />
                      </button>
                    </div>
                  </section>
                </>
              )}

              {/* Footer */}
              <footer className="dashboard-footer">
                © 2026 ProjectMatch AI.
                Built for smarter opportunities.
              </footer>
            </>
          ) : activePage === "My Projects" ? (
            <MyProjects />
          ) : activePage === "Job Analyzer" ? (
            <JobAnalyzer />
          ) : activePage === "Match Results" ? (
            <MatchResults />
          ) : activePage === "Skill Gap Analysis" ? (
            <SkillGapAnalysis />
          ) : activePage === "Analysis History" ? (
            <AnalysisHistory />
          ) : activePage === "Settings" ? (
            <Settings />
          ) : (
            /* Other Workspace Pages */
            <section className="dashboard-panel">
              <div
                style={{
                  padding: "32px",
                  minHeight: "300px",
                }}
              >
                <div className="welcome-label">
                  <Sparkles size={15} />
                  PROJECTMATCH AI WORKSPACE
                </div>

                <h1 style={{ marginTop: "20px" }}>
                  {activePage}
                </h1>

                <p
                  style={{
                    color: "#64748b",
                    marginTop: "10px",
                    lineHeight: "1.7",
                  }}
                >
                  {pageDescriptions[activePage] ||
                    "Explore this section of your ProjectMatch AI workspace."}
                </p>

                <div
                  style={{
                    marginTop: "24px",
                    padding: "18px",
                    background: "#F6F8FA",
                    borderRadius: "12px",
                  }}
                >
                  <strong>Coming soon</strong>

                  <p
                    style={{
                      color: "#64748b",
                      marginTop: "6px",
                      fontSize: "14px",
                    }}
                  >
                    We're building this feature
                    for your ProjectMatch AI workspace.
                  </p>
                </div>

                <button
                  className="dashboard-primary-button"
                  style={{ marginTop: "24px" }}
                  onClick={() => setActivePage("Dashboard")}
                >
                  <ArrowUpRight size={17} />
                  Back to Dashboard
                </button>
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
