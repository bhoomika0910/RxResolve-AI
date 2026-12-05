import { useEffect, useState } from "react";
import { Alert, Loading } from "../../components/Feedback.jsx";
import ThemeToggle from "../../components/ThemeToggle.jsx";
import { api } from "../../services/api.js";

export default function AdminSettingsPage() {
  const [me, setMe] = useState(null);
  const [aiStatus, setAiStatus] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.getMe(), api.getAiStatus()])
      .then(([user, ai]) => {
        setMe(user);
        setAiStatus(ai);
      })
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <Alert>{error}</Alert>;
  if (!me || !aiStatus) return <Loading />;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <div className="eyebrow">Administration</div>
          <h1>Admin Settings</h1>
          <p className="muted">Account information, display preferences, and AI runtime configuration status.</p>
        </div>
      </div>

      <div className="grid-2">
        <section className="card">
          <h2>Administrator Profile</h2>
          <dl className="details">
            <div>
              <dt>User ID</dt>
              <dd>#{me.id}</dd>
            </div>
            <div>
              <dt>Username</dt>
              <dd>@{me.username}</dd>
            </div>
            <div className="span-2">
              <dt>Full Name</dt>
              <dd>{me.full_name || "—"}</dd>
            </div>
          </dl>
          <p className="muted small" style={{ marginTop: 14 }}>
            Profile updates and password changes are managed via backend user configuration (no profile-update endpoint is currently exposed).
          </p>
        </section>

        <section className="card">
          <h2>Workspace Appearance</h2>
          <p className="muted small">Switch between light and dark themes. Preferences are saved locally in your browser.</p>
          <ThemeToggle />
        </section>
      </div>

      <section className="card">
        <h2>AI &amp; Analysis Runtime Status</h2>
        <dl className="details">
          <div>
            <dt>Local LLM Enabled</dt>
            <dd>{aiStatus.enabled ? "Yes" : "No"}</dd>
          </div>
          <div>
            <dt>Local LLM Reachable</dt>
            <dd>{aiStatus.available ? "Connected" : "Fallback mode"}</dd>
          </div>
          <div>
            <dt>Active Mode</dt>
            <dd>{aiStatus.mode}</dd>
          </div>
          <div>
            <dt>Configured Model</dt>
            <dd>{aiStatus.model}</dd>
          </div>
          <div className="span-2">
            <dt>Status Detail</dt>
            <dd>{aiStatus.detail}</dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
