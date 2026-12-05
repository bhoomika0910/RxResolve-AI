import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import CaseTable from "../../components/CaseTable.jsx";
import { Alert, EmptyState, Loading } from "../../components/Feedback.jsx";
import StatCard from "../../components/StatCard.jsx";
import { api } from "../../services/api.js";

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [cases, setCases] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.getDashboard(), api.getCases()])
      .then(([dash, allCases]) => {
        setData(dash);
        setCases(allCases);
      })
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <Alert>{error}</Alert>;
  if (!data) return <Loading />;

  const total = data.total_cases || 0;
  const resolutionRate = total > 0 ? Math.round((data.resolved_cases / total) * 100) : 0;
  const analyzedCount = cases.filter((c) => Boolean(c.category)).length;
  const unanalyzedCount = total - analyzedCount;
  const maxCategoryCount = Math.max(1, ...Object.values(data.by_category));
  const maxStatusCount = Math.max(1, ...Object.values(data.by_status));

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <div className="eyebrow">Operations &amp; Governance</div>
          <h1>Admin Operations Dashboard</h1>
          <p className="muted">Platform-wide claim rejection metrics, resolution trends, and recent case activity.</p>
        </div>
        <div className="actions">
          <Link to="/admin/analytics" className="btn btn-secondary">
            View Analytics
          </Link>
          <Link to="/admin/cases/new" className="btn btn-primary">
            + New Case
          </Link>
        </div>
      </div>

      <div className="stat-grid stat-grid-5">
        <StatCard label="Total Cases" value={data.total_cases} hint="All recorded claims" accent="navy" to="/admin/cases" />
        <StatCard label="Pending Cases" value={data.pending_cases} hint="Active workflow queue" accent="blue" to="/admin/cases" />
        <StatCard
          label="Resolved Cases"
          value={data.resolved_cases}
          hint={`${resolutionRate}% resolution rate`}
          accent="green"
          to="/admin/cases?status=Resolved"
        />
        <StatCard label="PA Required" value={data.pa_cases} hint="Prior auth workflow" accent="orange" to="/admin/pa" />
        <StatCard
          label="Analyzed Claims"
          value={analyzedCount}
          hint={`${unanalyzedCount} awaiting analysis`}
          accent="teal"
          to="/admin/analytics"
        />
      </div>

      <div className="grid-2">
        <section className="card">
          <div className="card-header">
            <h2>Workflow Status Distribution</h2>
            <Link to="/admin/cases" className="small">
              Manage queue →
            </Link>
          </div>
          <ul className="bar-list">
            {Object.entries(data.by_status).map(([status, count]) => (
              <li key={status}>
                <div className="bar-label">
                  <Link to={`/admin/cases?status=${encodeURIComponent(status)}`}>{status}</Link>
                  <span className="count">{count}</span>
                </div>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${(count / maxStatusCount) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="card">
          <div className="card-header">
            <h2>Rejection Category Trends</h2>
            <Link to="/admin/analytics" className="small">
              Full report →
            </Link>
          </div>
          {Object.keys(data.by_category).length === 0 ? (
            <p className="muted">No categorized cases yet.</p>
          ) : (
            <ul className="bar-list">
              {Object.entries(data.by_category)
                .sort((a, b) => b[1] - a[1])
                .map(([category, count]) => (
                  <li key={category}>
                    <div className="bar-label">
                      <span>{category}</span>
                      <span className="count">{count}</span>
                    </div>
                    <div className="bar-track">
                      <div className="bar-fill accent-teal-fill" style={{ width: `${(count / maxCategoryCount) * 100}%` }} />
                    </div>
                  </li>
                ))}
            </ul>
          )}
        </section>
      </div>

      <section className="card">
        <div className="card-header">
          <h2>Recent Case Activity</h2>
          <Link to="/admin/cases">View all cases →</Link>
        </div>
        {data.recent_cases.length === 0 ? (
          <EmptyState title="No cases yet">
            <Link to="/admin/cases/new">Create the first case</Link>
          </EmptyState>
        ) : (
          <CaseTable cases={data.recent_cases} linkPrefix="/admin/cases" compact />
        )}
      </section>
    </div>
  );
}
