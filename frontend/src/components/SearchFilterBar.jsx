import { CASE_STATUSES, CATEGORIES } from "../services/api.js";

export default function SearchFilterBar({
  searchText,
  onSearchTextChange,
  status,
  onStatusChange,
  category,
  onCategoryChange,
  onSubmit,
  onClear,
  hasFilters,
  showCategory = true,
  placeholder = "Search patient ID, case #, claim ID, medication, insurance…",
}) {
  return (
    <form className="card filter-bar" onSubmit={onSubmit}>
      <input
        type="search"
        placeholder={placeholder}
        value={searchText}
        maxLength={100}
        onChange={(e) => onSearchTextChange(e.target.value)}
        aria-label="Search cases"
      />
      <select value={status} onChange={(e) => onStatusChange(e.target.value)} aria-label="Filter by status">
        <option value="">All statuses</option>
        {CASE_STATUSES.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>
      {showCategory && (
        <select value={category} onChange={(e) => onCategoryChange(e.target.value)} aria-label="Filter by category">
          <option value="">All categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      )}
      <button type="submit" className="btn btn-primary">
        Search
      </button>
      {hasFilters && (
        <button type="button" className="btn btn-ghost" onClick={onClear}>
          Clear
        </button>
      )}
    </form>
  );
}
