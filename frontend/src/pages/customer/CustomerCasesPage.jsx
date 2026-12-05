import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import CaseTable from "../../components/CaseTable.jsx";
import { Alert, EmptyState, Loading } from "../../components/Feedback.jsx";
import Pagination from "../../components/Pagination.jsx";
import SearchFilterBar from "../../components/SearchFilterBar.jsx";
import { api } from "../../services/api.js";

const PAGE_SIZE = 10;

export default function CustomerCasesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = searchParams.get("q") || "";
  const status = searchParams.get("status") || "";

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
      .getCases({ q, status })
      .then(setCases)
      .catch((err) => setError(err.message));
  }, [q, status]);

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

  const hasFilters = Boolean(q || status);
  const pagedCases = cases ? cases.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE) : [];

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <div className="eyebrow">Patient &amp; Member Support</div>
          <h1>My Cases</h1>
          <p className="muted">Track the status and updates for your submitted prescription claim cases.</p>
        </div>
        <Link to="/customer/submit" className="btn btn-primary">
          + Submit a New Case
        </Link>
      </div>

      <SearchFilterBar
        searchText={searchText}
        onSearchTextChange={setSearchText}
        status={status}
        onStatusChange={(val) => updateFilter("status", val)}
        category=""
        onCategoryChange={() => {}}
        showCategory={false}
        onSubmit={handleSearch}
        onClear={clearFilters}
        hasFilters={hasFilters}
        placeholder="Search by case #, medication, claim number, or plan…"
      />

      <Alert>{error}</Alert>
      {!cases && !error && <Loading />}
      {cases && (
        <section className="card">
          <div className="muted small table-count">
            {cases.length} case{cases.length === 1 ? "" : "s"}
          </div>
          {cases.length === 0 ? (
            <EmptyState title="No cases found">
              {hasFilters ? "Try clearing your search or status filter." : <Link to="/customer/submit">Submit your first case</Link>}
            </EmptyState>
          ) : (
            <>
              <CaseTable
                cases={pagedCases}
                linkPrefix="/customer/cases"
                showPatient={false}
                showConfidence={false}
                showCategory={false}
              />
              <Pagination page={page} totalItems={cases.length} pageSize={PAGE_SIZE} onPageChange={setPage} />
            </>
          )}
        </section>
      )}
    </div>
  );
}
