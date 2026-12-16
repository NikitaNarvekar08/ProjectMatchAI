
import { memo } from "react";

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

function DashboardCharts({
  lastSevenDays,
  hasMatchingActivity,
  projectData,
}) {
  return (
    <section className="dashboard-chart-grid">
      {/* Matching Activity */}
      <div className="dashboard-panel">
        <div className="panel-heading">
          <div>
            <h3>Matching Activity</h3>
            <p>Your job matching performance this week</p>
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
  );
}

export default memo(DashboardCharts);
