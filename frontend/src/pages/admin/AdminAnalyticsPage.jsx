import { useEffect, useState } from "react";
import { Alert, Loading } from "../../components/Feedback.jsx";
import StatCard from "../../components/StatCard.jsx";
import { api } from "../../services/api.js";
import { confidenceLabel } from "../../utils/format.js";

function groupCounts(items, getter) {
  const counts = {};
  items.forEach((item) => {
    const key = getter(item) || "Unspecified";
    counts[key] = (counts[key] || 0) + 1;
  });
  return Object.entries(counts).sort((a, b) => b[1] - a[1]);
}

export default function AdminAnalyticsPage() {
  const [dashboard, setDashboard] = useState(null);
  const [cases, setCases] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.getDashboard(), api.getCases()])
      .then(([dash, list]) => {
        setDashboard(dash);
        setCases(list);
      })
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <Alert>{error}</Alert>;
  if (!dashboard || !cases) return <Loading />;

  const total = dashboard.total_cases || 0;
  const resolutionRate = total > 0 ? Math.round((dashboard.resolved_cases / total) * 100) : 0;
  const analyzed = cases.filter((c) => c.confidence !== null && c.confidence !== undefined);
  const avgConfidence =
    analyzed.length > 0
      ? Math.round((analyzed.reduce((sum, c) => sum + c.confidence, 0) / analyzed.length) * 100)
      : 0;

  const confidenceBuckets = { High: 0, Medium: 0, Low: 0, Unanalyzed: 0 };
  cases.forEach((c) => {
    const label = confidenceLabel(c.confidence);
    if (label) confidenceBuckets[label] += 1;
    else confidenceBuckets.Unanalyzed += 1;
  });

  const payerCounts = groupCounts(cases, (c) => c.insurance).slice(0, 6);
  const medicationCounts = groupCounts(cases, (c) => c.medication).slice(0, 6);
  const maxCategory = Math.max(1, ...Object.values(dashboard.by_category));
  const maxPayer = Math.max(1, ...payerCounts.map(([, n]) => n));

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <div className="eyebrow">Reporting &amp; Insights</div>
          <h1>Analytics &amp; Reports</h1>
          <p className="muted">Operational breakdown computed from live cases and dashboard aggregates.</p>
        </div>
      </div>

      <div className="stat-grid">
        <StatCard label="Total Volume" value={total} hint="Cases in system" accent="navy" />
        <StatCard label="Resolution Rate" value={`${resolutionRate}%`} hint={`${dashboard.resolved_cases} resolved`} accent="green" />
        <StatCard label="PA Share" value={total > 0 ? `${Math.round((dashboard.pa_cases / total) * 100)}%` : "0%"} hint={`${dashboard.pa_cases} PA cases`} accent="orange" />
        <StatCard label="Avg AI Confidence" value={`${avgConfidence}%`} hint={`Across ${analyzed.length} analyzed cases`} accent="teal" />
      </div>

      <div className="grid-2">
        <section className="card">
          <h2>Rejection Categories</h2>
          <ul className="bar-list">
            {Object.entries(dashboard.by_category)
              .sort((a, b) => b[1] - a[1])
              .map(([category, count]) => (
                <li key={category}>
                  <div className="bar-label">
                    <span>{category}</span>
                    <span className="count">{count}</span>
                  </div>
                  <div className="bar-track">
                    <div className="bar-fill" style={{ width: `${(count / maxCategory) * 100}%` }} />
                  </div>
                </li>
              ))}
          </ul>
        </section>

        <section className="card">
          <h2>Classifier Confidence Distribution</h2>
          <ul className="count-list">
            <li>
              <span>High Confidence (≥ 80%)</span>
              <span className="count">{confidenceBuckets.High}</span>
            </li>
            <li>
              <span>Medium Confidence (55% – 79%)</span>
              <span className="count">{confidenceBuckets.Medium}</span>
            </li>
            <li>
              <span>Low Confidence (&lt; 55%)</span>
              <span className="count">{confidenceBuckets.Low}</span>
            </li>
            <li>
              <span>Not Yet Analyzed</span>
              <span className="count">{confidenceBuckets.Unanalyzed}</span>
            </li>
          </ul>
        </section>
      </div>

      <div className="grid-2">
        <section className="card">
          <h2>Cases by Insurance / Payer</h2>
          {payerCounts.length === 0 ? (
            <p className="muted">No payer data available.</p>
          ) : (
            <ul className="bar-list">
              {payerCounts.map(([payer, count]) => (
                <li key={payer}>
                  <div className="bar-label">
                    <span>{payer}</span>
                    <span className="count">{count}</span>
                  </div>
                  <div className="bar-track">
                    <div className="bar-fill accent-teal-fill" style={{ width: `${(count / maxPayer) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card">
          <h2>Top Medications in Queue</h2>
          {medicationCounts.length === 0 ? (
            <p className="muted">No medication data available.</p>
          ) : (
            <ul className="count-list">
              {medicationCounts.map(([med, count]) => (
                <li key={med}>
                  <span>{med}</span>
                  <span className="count">{count}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
