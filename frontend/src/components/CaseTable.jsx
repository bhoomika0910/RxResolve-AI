import { Link, useNavigate } from "react-router-dom";
import { formatDate } from "../utils/format.js";
import { CategoryBadge, ConfidenceBadge, StatusBadge } from "./Badges.jsx";

// Table of cases shared across portals.
export default function CaseTable({
  cases,
  linkPrefix = "/cases",
  compact = false,
  showPatient = true,
  showConfidence = true,
  showCategory = true,
}) {
  const navigate = useNavigate();

  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Case</th>
            {showPatient && <th>Patient ID</th>}
            <th>Medication</th>
            {!compact && <th>Insurance</th>}
            {showCategory && <th>Category</th>}
            {!compact && showConfidence && <th>Confidence</th>}
            <th>Status</th>
            <th>Created</th>
          </tr>
        </thead>
        <tbody>
          {cases.map((c) => (
            <tr key={c.id} className="clickable" onClick={() => navigate(`${linkPrefix}/${c.id}`)}>
              <td>
                <Link to={`${linkPrefix}/${c.id}`} onClick={(e) => e.stopPropagation()}>
                  #{c.id}
                </Link>
                <div className="muted small">{c.claim_id}</div>
              </td>
              {showPatient && <td>{c.patient_id}</td>}
              <td>{c.medication}</td>
              {!compact && <td>{c.insurance}</td>}
              {showCategory && (
                <td>
                  <CategoryBadge category={c.category} />
                </td>
              )}
              {!compact && showConfidence && (
                <td>
                  <ConfidenceBadge confidence={c.confidence} />
                </td>
              )}
              <td>
                <StatusBadge status={c.status} />
              </td>
              <td className="nowrap">{formatDate(c.created_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
