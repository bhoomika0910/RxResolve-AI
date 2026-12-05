import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { StatusBadge } from "../../components/Badges.jsx";
import { Alert, EmptyState, Loading } from "../../components/Feedback.jsx";
import StatCard from "../../components/StatCard.jsx";
import { api } from "../../services/api.js";
import { formatDate } from "../../utils/format.js";

const FRIENDLY_NEXT_STEP = {
  New: "Your request has been received and is waiting for initial review.",
  "Under Review": "Our pharmacy support team is reviewing your claim rejection details.",
  "PA Required": "Prior authorization documentation is being prepared with your prescriber.",
  "Waiting for Information": "Additional information or documents may be needed from you or your prescriber.",
  Submitted: "Information has been submitted for payer review.",
  Resolved: "This claim support request is marked resolved.",
};

export default function CustomerDashboardPage({ user }) {
  const [cases, setCases] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.getCases().then(setCases).catch((err) => setError(err.message));
  }, []);

  if (error) return <Alert>{error}</Alert>;
  if (!cases) return <Loading />;

  const active = cases.filter((c) => c.status !== "Resolved");
  const waitingInfo = cases.filter((c) => c.status === "Waiting for Information");
  const resolved = cases.filter((c) => c.status === "Resolved");
  const recent = cases.slice(0, 5);

  return (
    <div className="page">
      <section className="card customer-hero-card">
        <div className="page-header" style={{ marginBottom: 0 }}>
          <div>
            <div className="eyebrow">Patient &amp; Member Support</div>
            <h1>Welcome, {user.full_name || user.username}</h1>
            <p className="muted">
              Track your prescription claim support requests, upload rejection notices, and see clear next steps.
            </p>
          </div>
          <Link to="/customer/submit" className="btn btn-primary btn-lg">
            + Submit a New Case
          </Link>
        </div>
      </section>

      <div className="stat-grid">
        <StatCard label="Submitted Cases" value={cases.length} hint="Total requests" accent="navy" to="/customer/cases" />
        <StatCard label="In Progress" value={active.length} hint="Currently being handled" accent="blue" to="/customer/cases" />
        <StatCard label="Needs Attention" value={waitingInfo.length} hint="Waiting for info" accent="orange" to="/customer/cases?status=Waiting%20for%20Information" />
        <StatCard label="Resolved" value={resolved.length} hint="Completed requests" accent="green" to="/customer/cases?status=Resolved" />
      </div>

      <section className="card">
        <div className="card-header">
          <h2>Recent Case Updates &amp; Next Steps</h2>
          <Link to="/customer/cases">View all my cases →</Link>
        </div>
        {recent.length === 0 ? (
          <EmptyState title="No cases submitted yet">
            <Link to="/customer/submit">Submit your first prescription claim question</Link>
          </EmptyState>
        ) : (
          <div className="customer-case-cards">
            {recent.map((c) => (
              <Link key={c.id} to={`/customer/cases/${c.id}`} className="customer-case-item">
                <div className="customer-case-top">
                  <div>
                    <strong>Case #{c.id} · {c.medication}</strong>
                    <div className="muted small">
                      Claim {c.claim_id} · {c.insurance} · Submitted {formatDate(c.created_at)}
                    </div>
                  </div>
                  <StatusBadge status={c.status} />
                </div>
                <p className="customer-next-step">
                  <strong>Next step:</strong> {FRIENDLY_NEXT_STEP[c.status] || "Reviewing your case details."}
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
