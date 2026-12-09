
import { useState } from "react";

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

import "./Dashboard.css";


const matchData = [
  { name: "Mon", score: 65 },
  { name: "Tue", score: 78 },
  { name: "Wed", score: 72 },
  { name: "Thu", score: 88 },
  { name: "Fri", score: 82 },
  { name: "Sat", score: 92 },
  { name: "Sun", score: 85 },
];


const projectData = [
  { name: "Web Development", value: 5, color: "#2563EB" },
  { name: "AI / Machine Learning", value: 3, color: "#8B5CF6" },
  { name: "Mobile Development", value: 2, color: "#06B6D4" },
  { name: "Other", value: 2, color: "#F59E0B" },
];


const activities = [
  {
    title: "Portfolio Website",
    description: "Matched with Frontend Developer role",
    score: "92%",
    time: "2 hours ago",
  },
  {
    title: "Customer Segmentation",
    description: "Skills analysis completed",
    score: "85%",
    time: "Yesterday",
  },
  {
    title: "StudentSpend",
    description: "Project added to portfolio",
    score: "New",
    time: "2 days ago",
  },
];


const pageDescriptions = {
  "Skill Gap Analysis":
    "Identify missing skills and discover what you need to improve.",

  "Analysis History":
    "Review your previous job description analyses and matching results.",

  Settings:
    "Manage your account preferences and ProjectMatch AI settings.",
};


function Dashboard({ user, onLogout }) {

  const [activePage, setActivePage] = useState("Dashboard");

  const username = user?.email?.split("@")[0] || "Developer";

  const userInitial = (user?.email?.[0] || "U").toUpperCase();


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

            <div className="header-avatar">
              {userInitial}
            </div>

          </div>

        </header>


        {/* Main Content */}
        <div className="dashboard-content">

          {/* Dashboard Home */}
          {activePage === "Dashboard" ? (

            <>

              {/* Welcome Section */}
              <section className="dashboard-welcome">

                <div>

                  <div className="welcome-label">
                    <Sparkles size={15} />
                    YOUR CAREER WORKSPACE
                  </div>

                  <h1>
                    Welcome back, {username}!
                  </h1>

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


              {/* Statistics Cards */}
              <section className="dashboard-stats">

                <StatCard
                  title="Total Projects"
                  value="12"
                  change="+2"
                  description="this month"
                  icon={FolderKanban}
                  color="blue"
                />

                <StatCard
                  title="Jobs Analyzed"
                  value="08"
                  change="+3"
                  description="this month"
                  icon={BriefcaseBusiness}
                  color="purple"
                />

                <StatCard
                  title="Average Match Score"
                  value="82%"
                  change="+6%"
                  description="compared to last month"
                  icon={Target}
                  color="green"
                />

                <StatCard
                  title="Skills to Improve"
                  value="05"
                  change="2 critical"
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

                    <ResponsiveContainer
                      width="100%"
                      height="100%"
                    >

                      <BarChart data={matchData}>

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

                    <ResponsiveContainer
                      width="100%"
                      height="100%"
                    >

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

                    {activities.map((activity) => (

                      <div
                        className="activity-item"
                        key={activity.title}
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

                    ))}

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
                    onClick={() =>
                      setActivePage("My Projects")
                    }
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
                    onClick={() =>
                      setActivePage("Job Analyzer")
                    }
                  >

                    <div className="quick-action-icon purple">
                      <FileSearch size={19} />
                    </div>

                    <div>
                      <strong>
                        Analyze Job Description
                      </strong>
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


              {/* Footer */}
              <footer className="dashboard-footer">
                © 2026 ProjectMatch AI.
                Built for smarter opportunities.
              </footer>

            </>


          ) : activePage === "My Projects" ? (

            /* My Projects Page */
            <MyProjects />


          ) : activePage === "Job Analyzer" ? (

            /* Job Analyzer Page */
            <JobAnalyzer />


          ) : activePage === "Match Results" ? (

            /* Match Results Page */
            <MatchResults />


          ) : activePage === "Skill Gap Analysis" ? (

            /* Skill Gap Analysis Page */
            <SkillGapAnalysis />


          ) : activePage === "Analysis History" ? (

            /* Analysis History Page */
            <AnalysisHistory />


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
                  onClick={() =>
                    setActivePage("Dashboard")
                  }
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
