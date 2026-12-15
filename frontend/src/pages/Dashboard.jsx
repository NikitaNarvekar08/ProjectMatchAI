
import { useCallback, useEffect, useState } from "react";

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
  Bell,
  X,
  Trash2,
  CheckCheck,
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

  // Notification state
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notificationLoading, setNotificationLoading] = useState(false);
  const [notificationError, setNotificationError] = useState("");

  // Dashboard data
  const [projects, setProjects] = useState([]);
  const [analyses, setAnalyses] = useState([]);

  // Loading and error states
  const [loading, setLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState("");

  // Fetch dashboard information whenever the Dashboard page is opened
  useEffect(() => {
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

  // Fetch notifications belonging to the logged-in user
  const fetchNotifications = useCallback(async () => {
    try {
      setNotificationLoading(true);
      setNotificationError("");

      const response = await api.get("/api/notifications/");

      setNotifications(response.data.notifications || []);
      setUnreadCount(response.data.unread_count || 0);
    } catch (error) {
      console.error("Notification loading error:", error);

      setNotificationError(
        error.response?.data?.detail ||
          "Unable to load notifications. Please try again."
      );
    } finally {
      setNotificationLoading(false);
    }
  }, []);

  // Load notifications when the dashboard component mounts
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchNotifications();
    }, 0);

    return () => clearTimeout(timer);
  }, [fetchNotifications]);

  // Mark a notification as read
  const handleMarkAsRead = async (notificationId) => {
    try {
      await api.put(`/api/notifications/${notificationId}/read`);
      await fetchNotifications();
    } catch (error) {
      console.error("Mark notification as read error:", error);

      setNotificationError(
        error.response?.data?.detail ||
          "Unable to mark this notification as read."
      );
    }
  };

  // Delete a notification
  const handleDeleteNotification = async (notificationId) => {
    try {
      await api.delete(`/api/notifications/${notificationId}`);
      await fetchNotifications();
    } catch (error) {
      console.error("Delete notification error:", error);

      setNotificationError(
        error.response?.data?.detail ||
          "Unable to delete this notification."
      );
    }
  };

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
            {/* Notification Bell and Dropdown */}
            <div style={{ position: "relative" }}>
              <button
                type="button"
                onClick={() => {
                  const shouldOpen = !showNotifications;
                  setShowNotifications(shouldOpen);

                  if (shouldOpen) {
                    fetchNotifications();
                  }
                }}
                aria-label={`Notifications, ${unreadCount} unread`}
                aria-expanded={showNotifications}
                title="Notifications"
                style={{
                  position: "relative",
                  width: "42px",
                  height: "42px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  border: "1px solid #E2E8F0",
                  borderRadius: "12px",
                  background: "#FFFFFF",
                  color: "#475569",
                  cursor: "pointer",
                }}
              >
                <Bell size={20} />

                {unreadCount > 0 && (
                  <span
                    style={{
                      position: "absolute",
                      top: "-6px",
                      right: "-6px",
                      minWidth: "19px",
                      height: "19px",
                      padding: "0 4px",
                      borderRadius: "20px",
                      background: "#EF4444",
                      color: "#FFFFFF",
                      fontSize: "11px",
                      fontWeight: 700,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div
                  style={{
                    position: "absolute",
                    top: "52px",
                    right: 0,
                    width: "350px",
                    maxWidth: "calc(100vw - 30px)",
                    background: "#FFFFFF",
                    border: "1px solid #E2E8F0",
                    borderRadius: "14px",
                    boxShadow: "0 12px 35px rgba(15, 23, 42, 0.15)",
                    zIndex: 1000,
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      padding: "16px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      borderBottom: "1px solid #E2E8F0",
                    }}
                  >
                    <div>
                      <strong style={{ fontSize: "15px" }}>
                        Notifications
                      </strong>

                      <p
                        style={{
                          fontSize: "12px",
                          color: "#64748B",
                          margin: "4px 0 0",
                        }}
                      >
                        {unreadCount} unread notifications
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowNotifications(false)}
                      aria-label="Close notifications"
                      style={{
                        border: "none",
                        background: "transparent",
                        color: "#64748B",
                        cursor: "pointer",
                      }}
                    >
                      <X size={18} />
                    </button>
                  </div>

                  <div style={{ maxHeight: "350px", overflowY: "auto" }}>
                    {notificationLoading ? (
                      <p style={{ padding: "20px", color: "#64748B" }}>
                        Loading notifications...
                      </p>
                    ) : notificationError ? (
                      <p
                        role="alert"
                        style={{
                          padding: "20px",
                          color: "#DC2626",
                          fontSize: "13px",
                        }}
                      >
                        {notificationError}
                      </p>
                    ) : notifications.length === 0 ? (
                      <p
                        style={{
                          padding: "25px 15px",
                          textAlign: "center",
                          color: "#64748B",
                          fontSize: "13px",
                        }}
                      >
                        No notifications yet.
                      </p>
                    ) : (
                      notifications.map((notification) => (
                        <div
                          key={notification.id}
                          style={{
                            padding: "14px",
                            borderBottom: "1px solid #F1F5F9",
                            background: notification.is_read
                              ? "#FFFFFF"
                              : "#EFF6FF",
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              gap: "10px",
                            }}
                          >
                            <strong style={{ fontSize: "13px" }}>
                              {notification.title}
                            </strong>

                            {!notification.is_read && (
                              <span
                                aria-label="Unread"
                                style={{
                                  width: "8px",
                                  height: "8px",
                                  borderRadius: "50%",
                                  background: "#2563EB",
                                  flexShrink: 0,
                                  marginTop: "4px",
                                }}
                              />
                            )}
                          </div>

                          <p
                            style={{
                              fontSize: "12px",
                              color: "#64748B",
                              lineHeight: "1.5",
                              margin: "7px 0",
                            }}
                          >
                            {notification.message}
                          </p>

                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                            }}
                          >
                            <span
                              style={{
                                fontSize: "11px",
                                color: "#94A3B8",
                              }}
                            >
                              {getTimeAgo(notification.created_at)}
                            </span>

                            <div style={{ display: "flex", gap: "12px" }}>
                              {!notification.is_read && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleMarkAsRead(notification.id)
                                  }
                                  aria-label="Mark notification as read"
                                  title="Mark as read"
                                  style={{
                                    border: "none",
                                    background: "transparent",
                                    color: "#2563EB",
                                    cursor: "pointer",
                                    padding: 0,
                                  }}
                                >
                                  <CheckCheck size={16} />
                                </button>
                              )}

                              <button
                                type="button"
                                onClick={() =>
                                  handleDeleteNotification(notification.id)
                                }
                                aria-label="Delete notification"
                                title="Delete notification"
                                style={{
                                  border: "none",
                                  background: "transparent",
                                  color: "#DC2626",
                                  cursor: "pointer",
                                  padding: 0,
                                }}
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {notificationError && !notificationLoading && (
                    <div
                      style={{
                        padding: "10px 12px",
                        borderTop: "1px solid #E2E8F0",
                      }}
                    >
                      <button
                        type="button"
                        onClick={fetchNotifications}
                        style={{
                          width: "100%",
                          padding: "8px",
                          border: "1px solid #CBD5E1",
                          borderRadius: "8px",
                          background: "#FFFFFF",
                          color: "#334155",
                          cursor: "pointer",
                        }}
                      >
                        Try again
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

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
                    Here's what's happening with your projects and
                    opportunities.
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

                        <span className="panel-period">Last 7 days</span>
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
                          onClick={() => setActivePage("Analysis History")}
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
                        onClick={() => setActivePage("Skill Gap Analysis")}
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
                © 2026 ProjectMatch AI. Built for smarter opportunities.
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

                <h1 style={{ marginTop: "20px" }}>{activePage}</h1>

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
                    We're building this feature for your ProjectMatch AI
                    workspace.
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
