import { useEffect, useState } from "react";
import { Alert, EmptyState, Loading } from "../../components/Feedback.jsx";
import { api } from "../../services/api.js";
import { formatDateTime } from "../../utils/format.js";

export default function AdminStaffPage() {
  const [me, setMe] = useState(null);
  const [cases, setCases] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.getMe(), api.getCases()])
      .then(([userInfo, caseList]) => {
        setMe(userInfo);
        setCases(caseList);
      })
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <Alert>{error}</Alert>;
  if (!cases || !me) return <Loading />;

  // Compute observed case counts from real dashboard/case data
  const totalCases = cases.length;
  const openCases = cases.filter((c) => c.status !== "Resolved").length;
  const paCases = cases.filter((c) => c.status === "PA Required" || c.category === "Prior Authorization Required").length;
  const lastUpdated = cases.reduce((latest, item) => {
    const ts = item.updated_at || item.created_at;
    return !latest || (ts && new Date(ts) > new Date(latest)) ? ts : latest;
  }, null);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <div className="eyebrow">Administration</div>
          <h1>Staff &amp; Access Overview</h1>
          <p className="muted">Operational workload summary and current account capabilities.</p>
        </div>
      </div>

      <div className="alert alert-info" role="note">
        <span>
          <strong>Backend Capability Notice:</strong> User listing, role assignment, and per-staff case assignment
          endpoints (e.g. <code>GET /api/users</code> and <code>assigned_to</code>) are not yet exposed by the backend.
          This view displays live authenticated session info from <code>/api/me</code> and queue workload from{" "}
          <code>/api/cases</code> without fabricating staff records.
        </span>
      </div>

      <div className="grid-2">
        <section className="card">
          <h2>Current Authenticated Administrator</h2>
          <dl className="details">
            <div>
              <dt>Account ID</dt>
              <dd>#{me.id}</dd>
            </div>
            <div>
              <dt>Username</dt>
              <dd>@{me.username}</dd>
            </div>
            <div className="span-2">
              <dt>Display Name</dt>
              <dd>{me.full_name || me.username}</dd>
            </div>
          </dl>
        </section>

        <section className="card">
          <h2>Shared Team Queue Summary</h2>
          <dl className="details">
            <div>
              <dt>Total Tracked Cases</dt>
              <dd>{totalCases}</dd>
            </div>
            <div>
              <dt>Open / Active Cases</dt>
              <dd>{openCases}</dd>
            </div>
            <div>
              <dt>PA Queue Cases</dt>
              <dd>{paCases}</dd>
            </div>
            <div>
              <dt>Latest Queue Activity</dt>
              <dd>{formatDateTime(lastUpdated)}</dd>
            </div>
          </dl>
        </section>
      </div>

      <section className="card">
        <h2>Configured Demo Accounts (Backend Seed)</h2>
        {cases.length === 0 ? (
          <EmptyState title="No case activity yet" />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Account</th>
                  <th>Portal Scope</th>
                  <th>Access Level</th>
                  <th>Session Source</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <strong>admin</strong>
                  </td>
                  <td>Admin Portal</td>
                  <td>
                    <span className="badge badge-teal">Operations, Policies, Analytics, Delete</span>
                  </td>
                  <td className="muted small">Authenticated via /api/login</td>
                </tr>
                <tr>
                  <td>
                    <strong>staff</strong>
                  </td>
                  <td>Staff Portal</td>
                  <td>
                    <span className="badge badge-blue">Case Processing, Analysis, PA Assistant</span>
                  </td>
                  <td className="muted small">Authenticated via /api/login</td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
