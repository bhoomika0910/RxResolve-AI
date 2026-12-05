import { useEffect, useState } from "react";
import { Alert, Loading } from "../../components/Feedback.jsx";
import ThemeToggle from "../../components/ThemeToggle.jsx";
import { api } from "../../services/api.js";

export default function CustomerProfilePage() {
  const [me, setMe] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.getMe().then(setMe).catch((err) => setError(err.message));
  }, []);

  if (error) return <Alert>{error}</Alert>;
  if (!me) return <Loading />;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <div className="eyebrow">Account</div>
          <h1>My Profile</h1>
          <p className="muted">Your authenticated account details and display preferences.</p>
        </div>
      </div>

      <div className="grid-2">
        <section className="card">
          <h2>Account Details</h2>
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
              <dt>Full Name</dt>
              <dd>{me.full_name || "—"}</dd>
            </div>
          </dl>
          <p className="muted small" style={{ marginTop: 14 }}>
            Profile editing is not yet available because the backend currently exposes read-only profile retrieval (<code>GET /api/me</code>).
          </p>
        </section>

        <section className="card">
          <h2>Display Theme</h2>
          <p className="muted small">Choose Light or Dark appearance for your portal.</p>
          <ThemeToggle />
        </section>
      </div>
    </div>
  );
}
