import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Alert } from "../components/Feedback.jsx";
import FileUpload from "../components/FileUpload.jsx";
import { FormSection } from "../components/FormSection.jsx";
import CaseForm, { EMPTY_CASE, validateCase } from "../components/CaseForm.jsx";
import { api } from "../services/api.js";

// Example values from the project's demo script. All fictional.
const DEMO_EXAMPLE = {
  patient_id: "PT-DEMO-01",
  claim_id: "RX-DEMO-01",
  medication: "ExampleMed 50 mg",
  insurance: "DemoHealth",
  rejection_code: "PA001",
  rejection_message: "Prior authorization required",
  quantity: "30",
  date_of_service: new Date().toISOString().slice(0, 10),
  prescriber: "",
  notes: "Demo case entered during presentation (fictional).",
};

export default function CreateCasePage({ portalBase = "" }) {
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY_CASE);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const [upload, setUpload] = useState(null); // response from /api/upload
  const [uploading, setUploading] = useState(false);

  async function handleUpload(file) {
    setUploading(true);
    setError("");
    try {
      setUpload(await api.uploadDocument(file));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  function applyExtractedFields() {
    const extracted = upload.extracted_fields;
    const next = { ...form };
    Object.keys(EMPTY_CASE).forEach((key) => {
      if (extracted[key]) next[key] = extracted[key];
    });
    setForm(next);
    setErrors({});
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const validationErrors = validateCase(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      setError("Please complete all required fields highlighted below.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      const payload = {
        ...form,
        date_of_service: form.date_of_service || null,
        document_id: upload?.document.id ?? null,
      };
      const created = await api.createCase(payload);
      navigate(`${portalBase}/cases/${created.id}`);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Create New Case</h1>
          <p className="muted">
            Record a rejected prescription claim manually or pre-fill fields from an uploaded notice.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => {
            setForm(DEMO_EXAMPLE);
            setErrors({});
            setError("");
          }}
        >
          Fill demo example
        </button>
      </div>

      <FormSection
        number={1}
        title="Supporting Rejection Document (Optional)"
        description='Upload a PDF, DOCX, or TXT rejection notice to extract "Patient ID:", "Medication:", and "Rejection Code:" fields automatically.'
        badge="Max 5 MB"
      >
        <FileUpload label="Choose rejection document" onUpload={handleUpload} busy={uploading} />

        {upload && (
          <div className="extract-result">
            <div className="extract-header">
              <div>
                <strong>{upload.document.filename}</strong> uploaded · suggested category:{" "}
                <span className="badge badge-outline">{upload.suggested_category}</span>
              </div>
              <div className="actions">
                <button type="button" className="btn btn-primary btn-sm" onClick={applyExtractedFields}>
                  Use extracted fields
                </button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setUpload(null)}>
                  Clear upload
                </button>
              </div>
            </div>
            <div className="grid-2">
              <div>
                <h3>Extracted fields</h3>
                <dl className="details compact">
                  {Object.entries(upload.extracted_fields).map(([key, value]) => (
                    <div key={key}>
                      <dt>{key.replaceAll("_", " ")}</dt>
                      <dd>{value || <span className="muted">not found</span>}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <div>
                <h3>Extracted text</h3>
                <pre className="text-preview">{upload.text_preview}</pre>
              </div>
            </div>
            <p className="muted small">The uploaded document will be linked automatically when you create the case.</p>
          </div>
        )}
      </FormSection>

      <form onSubmit={handleSubmit} noValidate>
        <CaseForm form={form} setForm={setForm} errors={errors} stepOffset={1} />

        <div className="card form-submit-bar">
          <Alert onClose={() => setError("")}>{error}</Alert>
          <div className="form-submit-row">
            <span className="muted small">
              New cases start in <strong>New</strong> status and can be analyzed immediately after creation.
            </span>
            <div className="form-actions inline-actions">
              <button type="button" className="btn btn-ghost" onClick={() => navigate(`${portalBase}/cases`)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Creating…" : "Create case"}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
