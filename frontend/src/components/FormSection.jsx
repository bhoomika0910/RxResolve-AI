export function FormSection({ number, title, description, badge, children, className = "" }) {
  return (
    <section className={`card form-section-card ${className}`}>
      <div className="form-section-header">
        <div className="form-section-title-row">
          {number !== undefined && <span className="form-section-step">{number}</span>}
          <div>
            <h2 className="form-section-title">{title}</h2>
            {description && <p className="muted small form-section-desc">{description}</p>}
          </div>
        </div>
        {badge && <span className="badge badge-outline">{badge}</span>}
      </div>
      <div className="form-section-body">{children}</div>
    </section>
  );
}

export function FormField({
  name,
  label,
  value,
  onChange,
  error,
  required = false,
  type = "text",
  maxLength,
  placeholder,
  hint,
  textarea = false,
  rows = 3,
  span2 = false,
}) {
  const inputProps = {
    id: name,
    name,
    value: value ?? "",
    maxLength,
    placeholder,
    onChange: (e) => onChange(name, e.target.value),
    "aria-invalid": error ? "true" : undefined,
    "aria-describedby": error ? `${name}-error` : hint ? `${name}-hint` : undefined,
  };

  return (
    <div className={`field ${span2 || textarea ? "span-2" : ""}`}>
      <label className="field-label" htmlFor={name}>
        <span>
          {label} {required && <span className="required" aria-hidden="true">*</span>}
        </span>
      </label>
      {textarea ? <textarea rows={rows} {...inputProps} /> : <input type={type} {...inputProps} />}
      {hint && !error && (
        <span id={`${name}-hint`} className="field-hint">
          {hint}
        </span>
      )}
      {error && (
        <span id={`${name}-error`} className="field-error" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
