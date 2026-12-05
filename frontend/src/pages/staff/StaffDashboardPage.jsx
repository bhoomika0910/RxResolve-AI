import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import CaseTable from "../../components/CaseTable.jsx";
import { Alert, EmptyState, Loading } from "../../components/Feedback.jsx";
import StatCard from "../../components/StatCard.jsx";
import { api } from "../../services/api.js";
import { isPaCase } from "../../utils/format.js";

export default function StaffDashboardPage({ user }) {
  const [cases, setCases] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.getCases().then(setCases).catch((err) => setError(err.message));
  }, []);

  if (error) return <Alert>{error}</Alert>;
  if (!cases) return <Loading />;

  const activeCases = cases.filter((c) => c.status !== "Resolved");
  const inProgressCases = cases.filter((c) =>
    ["Under Review", "PA Required", "Waiting for Information"].includes(c.status)
  );
  const needsIntake = cases.filter((c) => c.status === "New");
  const paOpen = activeCases.filter(isPaCase);

  const recentlyUpdated = [...cases]
    .sort((a, b) => new Date(b.updated_at || b.created_at) - new Date(a.updated_at || a.created_at))
    .slice(0, 6);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <div className="eyebrow">Operational Workspace</div>
          <h1>Welcome, {user.full_name || user.username}</h1>
          <p className="muted">
            Prioritize open claim rejections, run policy-grounded analysis, and prepare PA drafts for review.
          </p>
        </div>
        <div className="actions">
          <Link to="/staff/pa" className="btn btn-secondary">
            Open PA Queue
          </Link>
          <Link to="/staff/cases/new" className="btn btn-primary">
            + Intake New Case
          </Link>
        </div>
      </div>

      <div className="stat-grid">
        <StatCard label="Active Queue" value={activeCases.length} hint="Open cases needing handling" accent="navy" to="/staff/cases" />
        <StatCard label="New Intake" value={needsIntake.length} hint="Awaiting initial review" accent="blue" to="/staff/cases?status=New" />
        <StatCard label="In Progress" value={inProgressCases.length} hint="Review, PA, or info pending" accent="teal" to="/staff/cases?status=Under%20Review" />
        <StatCard label="PA Queue" value={paOpen.length} hint="Prior auth action required" accent="orange" to="/staff/pa" />
      </div>

      <div className="grid-2">
        <section className="card">
          <div className="card-header">
            <h2>Workload by Status</h2>
            <Link to="/staff/cases" className="small">
              Open queue →
            </Link>
          </div>
          <ul className="count-list">
            <li>
              <Link to="/staff/cases?status=New">New (Needs Intake / Analysis)</Link>
              <span className="count">{needsIntake.length}</span>
            </li>
            <li>
              <Link to="/staff/cases?status=Under%20Review">Under Review</Link>
              <span className="count">{cases.filter((c) => c.status === "Under Review").length}</span>
            </li>
            <li>
              <Link to="/staff/cases?status=PA%20Required">PA Required</Link>
              <span className="count">{cases.filter((c) => c.status === "PA Required").length}</span>
            </li>
            <li>
              <Link to="/staff/cases?status=Waiting%20for%20Information">Waiting for Information</Link>
              <span className="count">{cases.filter((c) => c.status === "Waiting for Information").length}</span>
            </li>
            <li>
              <Link to="/staff/cases?status=Submitted">Submitted</Link>
              <span className="count">{cases.filter((c) => c.status === "Submitted").length}</span>
            </li>
          </ul>
        </section>

        <section className="card">
          <h2>Daily Processing Checklist</h2>
          <ol className="steps">
            <li>Open <strong>New</strong> rejections and run <strong>Analyze Rejection</strong>.</li>
            <li>Verify matching sample policy excerpts and missing administrative fields.</li>
            <li>Prepare PA checklists and draft requests in the <strong>PA Assistant</strong>.</li>
            <li>Record manual staff review and update case status once submitted externally.</li>
          </ol>
        </section>
      </div>

      <section className="card">
        <div className="card-header">
          <h2>Recently Updated Cases</h2>
          <Link to="/staff/cases">View full queue →</Link>
        </div>
        {recentlyUpdated.length === 0 ? (
          <EmptyState title="No cases in queue">
            <Link to="/staff/cases/new">Create a new case</Link>
          </EmptyState>
        ) : (
          <CaseTable cases={recentlyUpdated} linkPrefix="/staff/cases" compact />
        )}
      </section>
    </div>
  );
}
