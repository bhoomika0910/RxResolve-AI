import { FormField, FormSection } from "./FormSection.jsx";

// The case input fields, shared by "Create case" and "Edit case".
export const EMPTY_CASE = {
  patient_id: "",
  claim_id: "",
  medication: "",
  insurance: "",
  rejection_code: "",
  rejection_message: "",
  quantity: "",
  date_of_service: "",
  prescriber: "",
  notes: "",
};

const REQUIRED = [
  { key: "patient_id", label: "Patient ID" },
  { key: "claim_id", label: "Prescription / Claim ID" },
  { key: "medication", label: "Medication name" },
  { key: "insurance", label: "Insurance / payer" },
  { key: "rejection_message", label: "Rejection message" },
];

export function validateCase(form) {
  const errors = {};
  REQUIRED.forEach(({ key, label }) => {
    if (!String(form[key] || "").trim()) {
      errors[key] = `${label} is required.`;
    }
  });
  return errors;
}

// Convert a case from the API into form values (null -> "").
export function caseToForm(caseData) {
  const form = {};
  Object.keys(EMPTY_CASE).forEach((key) => {
    form[key] = caseData[key] ?? "";
  });
  return form;
}

export default function CaseForm({ form, setForm, errors = {}, stepOffset = 0, flat = false }) {
  function handleChange(name, value) {
    setForm({ ...form, [name]: value });
  }

  const patientGroup = (
    <div className="form-groups-stack">
      <div className="form-subgroup">
        <div className="form-subgroup-title">Patient &amp; Claim Identifiers</div>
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
            hint="Use synthetic demo patient IDs only."
          />
          <FormField
            name="claim_id"
            label="Prescription / Claim ID"
            value={form.claim_id}
            onChange={handleChange}
            error={errors.claim_id}
            required
            maxLength={50}
            placeholder="e.g. RX-50011"
            hint="Reference number from the pharmacy claim."
          />
        </div>
      </div>

      <div className="form-subgroup">
        <div className="form-subgroup-title">Prescription &amp; Insurance Information</div>
        <div className="form-grid">
          <FormField
            name="medication"
            label="Medication Name &amp; Strength"
            value={form.medication}
            onChange={handleChange}
            error={errors.medication}
            required
            maxLength={120}
            placeholder="e.g. ExampleMed 50 mg"
          />
          <FormField
            name="quantity"
            label="Quantity Requested / Dispensed"
            value={form.quantity}
            onChange={handleChange}
            error={errors.quantity}
            maxLength={50}
            placeholder="e.g. 30 tablets"
          />
          <FormField
            name="insurance"
            label="Insurance / Payer"
            value={form.insurance}
            onChange={handleChange}
            error={errors.insurance}
            required
            maxLength={120}
            placeholder="e.g. DemoHealth"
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
            label="Prescriber"
            value={form.prescriber}
            onChange={handleChange}
            error={errors.prescriber}
            maxLength={120}
            placeholder="Prescriber name or NPI (optional)"
            span2
          />
        </div>
      </div>
    </div>
  );

  const rejectionGroup = (
    <div className="form-grid">
      <FormField
        name="rejection_code"
        label="Rejection Code"
        value={form.rejection_code}
        onChange={handleChange}
        error={errors.rejection_code}
        maxLength={20}
        placeholder="e.g. PA001, 70, 75, 76, 79, 608"
        hint="Optional NCPDP or demo rejection code."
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
        placeholder="Paste the exact rejection message returned by the payer"
        hint="Used by the classifier and policy search to identify next steps."
      />
      <FormField
        name="notes"
        label="Additional Context / Notes"
        value={form.notes}
        onChange={handleChange}
        error={errors.notes}
        textarea
        rows={3}
        maxLength={4000}
        placeholder="Optional administrative context, prior attempts, or follow-up details"
      />
    </div>
  );

  if (flat) {
    return (
      <div className="form-groups-stack">
        {patientGroup}
        <div className="form-subgroup">
          <div className="form-subgroup-title">Rejection Information</div>
          {rejectionGroup}
        </div>
      </div>
    );
  }

  return (
    <div className="form-sections-stack">
      <FormSection
        number={stepOffset + 1}
        title="Patient & Case Information"
        description="Structured patient, prescription, and insurance identifiers for this claim."
        badge="Required fields marked *"
      >
        {patientGroup}
      </FormSection>

      <FormSection
        number={stepOffset + 2}
        title="Rejection Information"
        description="Enter the rejection code, exact payer response, and supporting administrative context."
      >
        {rejectionGroup}
      </FormSection>
    </div>
  );
}
