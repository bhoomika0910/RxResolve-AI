import { useState } from "react";
import { Link } from "react-router-dom";
import { EMPTY_CASE, validateCase } from "../../components/CaseForm.jsx";
import { Alert } from "../../components/Feedback.jsx";
import FileUpload from "../../components/FileUpload.jsx";
import { FormField, FormSection } from "../../components/FormSection.jsx";
import { api } from "../../services/api.js";

export default function CustomerSubmitCasePage() {
  const [form, setForm] = useState(EMPTY_CASE);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [upload, setUpload] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedCase, setSubmittedCase] = useState(null);

  function handleChange(name, value) {
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  }

  async function handleUpload(file) {
    setUploading(true);
    setError("");
    try {
      const res = await api.uploadDocument(file);
      setUpload(res);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  function applyExtractedFields() {
    if (!upload?.extracted_fields) return;
    const next = { ...form };
    Object.keys(EMPTY_CASE).forEach((key) => {
      if (upload.extracted_fields[key]) next[key] = upload.extracted_fields[key];
    });
    setForm(next);
    setErrors({});
  }

  function handleContinueToReview(event) {
    event.preventDefault();
    const validationErrors = validateCase(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      setError("Please complete all required fields before reviewing your submission.");
      return;
    }
    setError("");
    setReviewing(true);
  }

  async function handleFinalSubmit() {
    setSubmitting(true);
    setError("");
    try {
      const payload = {
        ...form,
        date_of_service: form.date_of_service || null,
        document_id: upload?.document.id ?? null,
      };
      const created = await api.createCase(payload);
      setSubmittedCase(created);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (submittedCase) {
    return (
      <div className="page">
        <section className="card confirmation-card">
          <div className="confirmation-icon" aria-hidden="true">✓</div>
          <h1>Case Submitted Successfully</h1>
          <p className="muted">
            Your prescription claim support request has been recorded with reference number{" "}
            <strong>Case #{submittedCase.id}</strong> (Claim {submittedCase.claim_id}).
          </p>
          <dl className="details" style={{ margin: "20px 0" }}>
            <div>
              <dt>Case Reference</dt>
              <dd>#{submittedCase.id}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>{submittedCase.status}</dd>
            </div>
            <div>
              <dt>Medication</dt>
              <dd>{submittedCase.medication}</dd>
            </div>
            <div>
              <dt>Insurance</dt>
              <dd>{submittedCase.insurance}</dd>
            </div>
          </dl>
          <div className="actions">
            <Link to={`/customer/cases/${submittedCase.id}`} className="btn btn-primary">
              Track Case #{submittedCase.id}
            </Link>
            <Link to="/customer" className="btn btn-ghost">
              Back to Dashboard
            </Link>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <div className="eyebrow">Patient Claim Support</div>
          <h1>Submit a New Case</h1>
          <p className="muted">
            Follow the sections below to share your prescription rejection details. Do not enter real protected health information in this demo.
          </p>
        </div>
      </div>

      <Alert onClose={() => setError("")}>{error}</Alert>

      {!reviewing ? (
        <form onSubmit={handleContinueToReview} noValidate className="form-sections-stack">
          <FormSection
            number={1}
            title="Patient / Case Information"
            description="Provide your synthetic patient ID, prescription details, and insurance plan information."
            badge="Required fields marked *"
          >
            <div className="form-groups-stack">
              <div className="form-subgroup">
                <div className="form-subgroup-title">Patient &amp; Case Reference</div>
                <div className="form-grid">
                  <FormField
                    name="patient_id"
                    label="Patient ID"
                    value={form.patient_id}
                    onChange={handleChange}
                    error={errors.patient_id}
                    required
                    maxLength={50}
                    placeholder="e.g. PT-10011"
                    hint="Use your synthetic demo patient ID."
                  />
                  <FormField
                    name="claim_id"
                    label="Claim / Prescription Number"
                    value={form.claim_id}
                    onChange={handleChange}
                    error={errors.claim_id}
                    required
                    maxLength={50}
                    placeholder="e.g. RX-50011"
                    hint="Found on your pharmacy receipt or rejection notice."
                  />
                </div>
              </div>

              <div className="form-subgroup">
                <div className="form-subgroup-title">Prescription Information</div>
                <div className="form-grid">
                  <FormField
                    name="medication"
                    label="Medication Name"
                    value={form.medication}
                    onChange={handleChange}
                    error={errors.medication}
                    required
                    maxLength={120}
                    placeholder="e.g. ExampleMed 50 mg"
                  />
                  <FormField
                    name="quantity"
                    label="Quantity"
                    value={form.quantity}
                    onChange={handleChange}
                    error={errors.quantity}
                    maxLength={50}
                    placeholder="e.g. 30 tablets (optional)"
                  />
                  <FormField
                    name="date_of_service"
                    label="Date of Service"
                    type="date"
                    value={form.date_of_service}
                    onChange={handleChange}
                    error={errors.date_of_service}
                  />
                  <FormField
                    name="prescriber"
                    label="Prescriber Name"
                    value={form.prescriber}
                    onChange={handleChange}
                    error={errors.prescriber}
                    maxLength={120}
                    placeholder="e.g. Dr. Jordan (optional)"
                  />
                </div>
              </div>

              <div className="form-subgroup">
                <div className="form-subgroup-title">Insurance Information</div>
                <div className="form-grid">
                  <FormField
                    name="insurance"
                    label="Insurance / Health Plan Name"
                    value={form.insurance}
                    onChange={handleChange}
                    error={errors.insurance}
                    required
                    maxLength={120}
                    placeholder="e.g. DemoHealth"
                    span2
                  />
                </div>
              </div>
            </div>
          </FormSection>

          <FormSection
            number={2}
            title="Rejection Information"
            description="Share the rejection code or message shown by the pharmacy or insurance plan."
          >
            <div className="form-grid">
              <FormField
                name="rejection_code"
                label="Rejection Code"
                value={form.rejection_code}
                onChange={handleChange}
                error={errors.rejection_code}
                maxLength={20}
                placeholder="e.g. PA001 or 75 (if listed)"
              />
              <FormField
                name="rejection_message"
                label="Payer Rejection Message"
                value={form.rejection_message}
                onChange={handleChange}
                error={errors.rejection_message}
                required
                textarea
                rows={3}
                maxLength={2000}
                placeholder="Copy or describe the message explaining why the prescription was rejected"
              />
              <FormField
                name="notes"
                label="Additional Rejection Details"
                value={form.notes}
                onChange={handleChange}
                error={errors.notes}
                textarea
                rows={3}
                maxLength={4000}
                placeholder="Optional: anything else the pharmacy told you"
              />
            </div>
          </FormSection>

          <FormSection
            number={3}
            title="Supporting Documents"
            description="Optional: attach a pharmacy rejection notice so our team has the full text."
            badge="PDF, DOCX, TXT · Max 5 MB"
          >
            <FileUpload label="Upload supporting document" onUpload={handleUpload} busy={uploading} />
            {upload && (
              <div className="extract-result">
                <div className="extract-header">
                  <div>
                    <strong>{upload.document.filename}</strong> ready to attach
                  </div>
                  <div className="actions">
                    <button type="button" className="btn btn-secondary btn-sm" onClick={applyExtractedFields}>
                      Auto-fill from document
                    </button>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setUpload(null)}>
                      Remove
                    </button>
                  </div>
                </div>
                <pre className="text-preview">{upload.text_preview}</pre>
              </div>
            )}
          </FormSection>

          <div className="card form-submit-bar">
            <div className="form-submit-row">
              <span className="muted small">Step 4: You will review all details before final submission.</span>
              <div className="form-actions inline-actions">
                <Link to="/customer" className="btn btn-ghost">
                  Cancel
                </Link>
                <button type="submit" className="btn btn-primary">
                  Review Submission →
                </button>
              </div>
            </div>
          </div>
        </form>
      ) : (
        <FormSection
          number={4}
          title="Review and Submit"
          description="Verify your information below before submitting your case."
        >
          <dl className="details" style={{ marginBottom: 20 }}>
            <div><dt>Patient ID</dt><dd>{form.patient_id}</dd></div>
            <div><dt>Claim / Rx Number</dt><dd>{form.claim_id}</dd></div>
            <div><dt>Medication</dt><dd>{form.medication}</dd></div>
            <div><dt>Quantity</dt><dd>{form.quantity || "—"}</dd></div>
            <div><dt>Insurance</dt><dd>{form.insurance}</dd></div>
            <div><dt>Date of Service</dt><dd>{form.date_of_service || "—"}</dd></div>
            <div><dt>Prescriber</dt><dd>{form.prescriber || "—"}</dd></div>
            <div><dt>Rejection Code</dt><dd>{form.rejection_code || "—"}</dd></div>
            <div className="span-2"><dt>Rejection Message</dt><dd className="quote">{form.rejection_message}</dd></div>
            {form.notes && <div className="span-2"><dt>Additional Details</dt><dd className="pre-line">{form.notes}</dd></div>}
            <div className="span-2">
              <dt>Attached Document</dt>
              <dd>{upload ? upload.document.filename : "None"}</dd>
            </div>
          </dl>

          <div className="form-actions">
            <button type="button" className="btn btn-ghost" onClick={() => setReviewing(false)} disabled={submitting}>
              ← Back to Edit
            </button>
            <button type="button" className="btn btn-primary" onClick={handleFinalSubmit} disabled={submitting}>
              {submitting ? "Submitting…" : "Submit Case"}
            </button>
          </div>
        </FormSection>
      )}
    </div>
  );
}
