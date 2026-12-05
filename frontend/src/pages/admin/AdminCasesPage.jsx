import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import CaseTable from "../../components/CaseTable.jsx";
import { Alert, EmptyState, Loading } from "../../components/Feedback.jsx";
import Pagination from "../../components/Pagination.jsx";
import SearchFilterBar from "../../components/SearchFilterBar.jsx";
import { api } from "../../services/api.js";

const PAGE_SIZE = 10;

export default function AdminCasesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get("q") || "";
  const status = searchParams.get("status") || "";
  const category = searchParams.get("category") || "";

  const [searchText, setSearchText] = useState(q);
  const [cases, setCases] = useState(null);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    setSearchText(q);
  }, [q]);

  useEffect(() => {
    setCases(null);
    setError("");
    setPage(1);
    api
      .getCases({ q, status, category })
      .then(setCases)
      .catch((err) => setError(err.message));
  }, [q, status, category]);

  function updateFilter(key, value) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next);
  }

  function handleSearch(event) {
    event.preventDefault();
    updateFilter("q", searchText.trim());
  }

  function clearFilters() {
    setSearchText("");
    setSearchParams({});
  }

  const hasFilters = Boolean(q || status || category);
  const pagedCases = cases ? cases.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE) : [];

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <div className="eyebrow">Admin Operations</div>
          <h1>Case Management</h1>
          <p className="muted">Review, filter, analyze, and audit all claim rejection cases across the platform.</p>
        </div>
        <Link to="/admin/cases/new" className="btn btn-primary">
          + New Case
        </Link>
      </div>

      <SearchFilterBar
        searchText={searchText}
        onSearchTextChange={setSearchText}
        status={status}
        onStatusChange={(val) => updateFilter("status", val)}
        category={category}
        onCategoryChange={(val) => updateFilter("category", val)}
        onSubmit={handleSearch}
        onClear={clearFilters}
        hasFilters={hasFilters}
      />

      <Alert>{error}</Alert>
      {!cases && !error && <Loading />}
      {cases && (
        <section className="card">
          <div className="muted small table-count">
            {cases.length} case{cases.length === 1 ? "" : "s"} found
          </div>
          {cases.length === 0 ? (
            <EmptyState title="No cases found">
              {hasFilters ? "Try different search terms or clear the filters." : <Link to="/admin/cases/new">Create a case</Link>}
            </EmptyState>
          ) : (
            <>
              <CaseTable cases={pagedCases} linkPrefix="/admin/cases" />
              <Pagination page={page} totalItems={cases.length} pageSize={PAGE_SIZE} onPageChange={setPage} />
            </>
          )}
        </section>
      )}
    </div>
  );
}
