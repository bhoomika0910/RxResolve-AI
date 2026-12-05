import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import CaseTable from "../../components/CaseTable.jsx";
import { Alert, EmptyState, Loading } from "../../components/Feedback.jsx";
import Pagination from "../../components/Pagination.jsx";
import SearchFilterBar from "../../components/SearchFilterBar.jsx";
import { api } from "../../services/api.js";

const PAGE_SIZE = 10;

export default function StaffCasesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get("q") || "";
  const status = searchParams.get("status") || "";
  const category = searchParams.get("category") || "";
  const view = searchParams.get("view") || "active";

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

  const filteredCases = (cases || []).filter((c) => {
    if (status) return true;
    if (view === "active") return c.status !== "Resolved";
    if (view === "pa") return c.status === "PA Required" || c.category === "Prior Authorization Required";
    return true;
  });

  const hasFilters = Boolean(q || status || category);
  const pagedCases = filteredCases.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <div className="eyebrow">Case Processing</div>
          <h1>Staff Case Queue</h1>
          <p className="muted">
            Process open prescription claim rejections, review policy requirements, and prepare PA drafts.
          </p>
        </div>
        <Link to="/staff/cases/new" className="btn btn-primary">
          + New Case
        </Link>
      </div>

      <div className="tab-pills" role="tablist" aria-label="Queue filter">
        <button
          type="button"
          role="tab"
          aria-selected={view === "active" && !status}
          className={`tab-pill ${view === "active" && !status ? "active" : ""}`}
          onClick={() => {
            const next = new URLSearchParams(searchParams);
            next.set("view", "active");
            next.delete("status");
            setSearchParams(next);
            setPage(1);
          }}
        >
          Active Queue
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === "pa" && !status}
          className={`tab-pill ${view === "pa" && !status ? "active" : ""}`}
          onClick={() => {
            const next = new URLSearchParams(searchParams);
            next.set("view", "pa");
            next.delete("status");
            setSearchParams(next);
            setPage(1);
          }}
        >
          PA Required
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={view === "all" || Boolean(status)}
          className={`tab-pill ${view === "all" || Boolean(status) ? "active" : ""}`}
          onClick={() => {
            updateFilter("view", "all");
            setPage(1);
          }}
        >
          All Cases
        </button>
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
            {filteredCases.length} case{filteredCases.length === 1 ? "" : "s"} in view
          </div>
          {filteredCases.length === 0 ? (
            <EmptyState title="No cases match this queue view">
              {hasFilters ? "Try clearing your search or status filters." : <Link to="/staff/cases/new">Create a new case</Link>}
            </EmptyState>
          ) : (
            <>
              <CaseTable cases={pagedCases} linkPrefix="/staff/cases" />
              <Pagination page={page} totalItems={filteredCases.length} pageSize={PAGE_SIZE} onPageChange={setPage} />
            </>
          )}
        </section>
      )}
    </div>
  );
}
