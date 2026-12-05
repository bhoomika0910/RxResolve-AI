import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { StatusBadge } from "../../components/Badges.jsx";
import { Alert, Loading } from "../../components/Feedback.jsx";
import { api } from "../../services/api.js";
import { formatDate, formatDateTime } from "../../utils/format.js";

const PROGRESS_STEPS = ["New", "Under Review", "PA Required", "Submitted", "Resolved"];

export default function CustomerCaseDetailsPage() {
  const { id } = useParams();
  const [caseData, setCaseData] = useState(null);
  const [error, setError] = useState("");
  const [openDocument, setOpenDocument] = useState(null);

  useEffect(() => {
    setCaseData(null);
    setError("");
    api.getCase(id).then(setCaseData).catch((err) => setError(err.message));
  }, [id]);

  async function toggleDocument(documentId) {
    if (openDocument?.id === documentId) {
      setOpenDocument(null);
      return;
    }
    try {
      setOpenDocument(await api.getDocument(documentId));
    } catch (err) {
      setError(err.message);
    }
  }

  if (error && !caseData) return <Alert>{error}</Alert>;
  if (!caseData) return <Loading />;

  const activeStepIdx = Math.max(
    0,
    PROGRESS_STEPS.findIndex((s) => s === caseData.status || (caseData.status === "Waiting for Information" && s === "Under Review"))
  );

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <div className="breadcrumb">
            <Link to="/customer/cases">My Cases</Link> / Case #{caseData.id}
          </div>
          <h1>
            Case #{caseData.id} · {caseData.medication}
          </h1>
          <div className="header-badges">
            <StatusBadge status={caseData.status} />
            <span className="muted small">Submitted {formatDate(caseData.created_at)}</span>
          </div>
        </div>
        <Link to="/customer/cases" className="btn btn-ghost">
          ← Back to My Cases
        </Link>
      </div>

      <Alert onClose={() => setError("")}>{error}</Alert>

      <section className="card">
        <h2>Case Progress</h2>
        <div className="progress-steps" aria-label="Case status progress">
          {PROGRESS_STEPS.map((step, index) => (
            <div key={step} className={`progress-step ${index <= activeStepIdx ? "done" : ""}`}>
              <div className="progress-dot">{index < activeStepIdx ? "✓" : index + 1}</div>
              <span>{step}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="grid-2">
        <section className="card">
          <h2>Case Summary</h2>
          <dl className="details">
            <div><dt>Case Reference</dt><dd>#{caseData.id}</dd></div>
            <div><dt>Claim Number</dt><dd>{caseData.claim_id}</dd></div>
            <div><dt>Medication</dt><dd>{caseData.medication}</dd></div>
            <div><dt>Quantity</dt><dd>{caseData.quantity || "—"}</dd></div>
            <div><dt>Insurance Plan</dt><dd>{caseData.insurance}</dd></div>
            <div><dt>Date of Service</dt><dd>{formatDate(caseData.date_of_service)}</dd></div>
            <div className="span-2">
              <dt>Rejection Message</dt>
              <dd className="quote">{caseData.rejection_message}</dd>
            </div>
          </dl>
        </section>

        <section className="card">
          <h2>What This Means &amp; Next Steps</h2>
          {caseData.explanation ? (
            <p className="pre-line">{caseData.explanation}</p>
          ) : (
            <p className="muted">Your case is queued for review. Plain-language guidance will appear here once reviewed.</p>
          )}
          {caseData.next_steps?.length > 0 && (
            <>
              <h3>Recommended Next Steps</h3>
              <ol className="steps">
                {caseData.next_steps.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ol>
            </>
          )}
        </section>
      </div>

      <div className="grid-2">
        <section className="card">
          <h2>Status Updates</h2>
          <ol className="timeline">
            {caseData.history.map((entry, idx) => (
              <li key={idx}>
                <div>
                  <StatusBadge status={entry.new_status} />
                </div>
                <div className="muted small">{formatDateTime(entry.changed_at)}</div>
              </li>
            ))}
          </ol>
        </section>

        <section className="card">
          <h2>Submitted Documents</h2>
          {caseData.documents.length === 0 ? (
            <p className="muted">No documents attached to this case.</p>
          ) : (
            <ul className="doc-list">
              {caseData.documents.map((doc) => (
                <li key={doc.id}>
                  <button className="link-button" onClick={() => toggleDocument(doc.id)}>
                    {doc.filename}
                  </button>
                  <span className="muted small">
                    {doc.file_type.toUpperCase()} · {formatDateTime(doc.uploaded_at)}
                  </span>
                  {openDocument?.id === doc.id && <pre className="text-preview">{openDocument.content}</pre>}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
