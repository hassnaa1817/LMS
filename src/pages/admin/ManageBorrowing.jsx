import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  AdminAvatar,
  AdminEmpty,
  AdminPageIntro,
  AdminPagination,
  AdminStatus,
} from "../../components/admin/AdminUI";
import Icon from "../../components/Icon";
import { useAdmin } from "../../context/useAdmin";
import { formatDate } from "../../utils/date";

const PAGE_SIZE = 8;

function ManageBorrowing() {
  const { loans, members, books } = useAdmin();
  const [searchParams, setSearchParams] = useSearchParams();
  const [status, setStatus] = useState("All records");
  const [memberFilter, setMemberFilter] = useState(searchParams.get("member") ?? "all");
  const [bookFilter, setBookFilter] = useState(searchParams.get("book") ?? "all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const query = searchParams.get("search") ?? "";

  const visibleLoans = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return loans
      .filter((loan) => {
        const matchesSearch = `${loan.id} ${loan.member?.fullName ?? ""} ${loan.book?.title ?? ""}`
          .toLowerCase()
          .includes(needle);
        const matchesStatus = status === "All records" || loan.status === status;
        const matchesMember = memberFilter === "all" || loan.memberId === memberFilter;
        const matchesBook = bookFilter === "all" || loan.bookId === bookFilter;
        const matchesFrom = !fromDate || loan.borrowedAt >= fromDate;
        const matchesTo = !toDate || loan.borrowedAt <= toDate;
        return matchesSearch && matchesStatus && matchesMember && matchesBook && matchesFrom && matchesTo;
      })
      .sort((a, b) =>
        sort === "due"
          ? a.dueAt.localeCompare(b.dueAt)
          : b.borrowedAt.localeCompare(a.borrowedAt),
      );
  }, [bookFilter, fromDate, loans, memberFilter, query, sort, status, toDate]);
  const pages = Math.ceil(visibleLoans.length / PAGE_SIZE);
  const currentPage = Math.min(page, Math.max(1, pages));
  const pagedLoans = visibleLoans.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );
  const statusCounts = {
    "All records": loans.length,
    Borrowed: loans.filter((loan) => loan.status === "Borrowed").length,
    Overdue: loans.filter((loan) => loan.status === "Overdue").length,
    Returned: loans.filter((loan) => loan.status === "Returned").length,
  };

  function updateSearch(value) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set("search", value);
    else next.delete("search");
    setSearchParams(next, { replace: true });
    setPage(1);
  }

  function clearFilters() {
    updateSearch("");
    setStatus("All records");
    setMemberFilter("all");
    setBookFilter("all");
    setFromDate("");
    setToDate("");
    const next = new URLSearchParams(searchParams);
    next.delete("member");
    next.delete("book");
    setSearchParams(next, { replace: true });
  }

  return (
    <div className="admin-page-stack">
      <AdminPageIntro
        description="Monitor every circulation record from checkout through return."
        eyebrow="CIRCULATION DESK"
        title="Borrowing management"
      />
      <div className="admin-mini-stats">
        <div><span>All records</span><strong>{loans.length}</strong></div>
        <div><span>On loan</span><strong>{statusCounts.Borrowed}</strong></div>
        <div><span>Overdue</span><strong className={statusCounts.Overdue ? "admin-text-danger" : ""}>{statusCounts.Overdue}</strong></div>
        <div><span>Returned</span><strong>{statusCounts.Returned}</strong></div>
      </div>
      <section className="admin-panel admin-list-panel">
        <div className="admin-record-tabs" role="group" aria-label="Filter borrowing status">
          {Object.entries(statusCounts).map(([label, count]) => (
            <button
              aria-pressed={status === label}
              className={status === label ? "admin-record-tab admin-record-tab--active" : "admin-record-tab"}
              key={label}
              onClick={() => { setStatus(label); setPage(1); }}
              type="button"
            >
              {label}<span>{count}</span>
            </button>
          ))}
        </div>
        <div className="admin-list-toolbar admin-list-toolbar--wrap">
          <label className="admin-search-field">
            <Icon name="search" size={17} />
            <span className="visually-hidden">Search member, title or record ID</span>
            <input onChange={(event) => updateSearch(event.target.value)} placeholder="Search member, book, or record ID..." value={query} />
            {query && <button aria-label="Clear borrowing search" onClick={() => updateSearch("")} type="button"><Icon name="close" size={14} /></button>}
          </label>
          <label className="admin-filter-select">
            <span className="visually-hidden">Filter by member</span>
            <select onChange={(event) => { setMemberFilter(event.target.value); setPage(1); }} value={memberFilter}>
              <option value="all">All members</option>
              {members.map((member) => <option key={member.id} value={member.id}>{member.fullName}</option>)}
            </select>
          </label>
          <label className="admin-filter-select">
            <span className="visually-hidden">Filter by book</span>
            <select onChange={(event) => { setBookFilter(event.target.value); setPage(1); }} value={bookFilter}>
              <option value="all">All books</option>
              {books.map((book) => <option key={book.id} value={book.id}>{book.title}</option>)}
            </select>
          </label>
          <label className="admin-date-filter"><span>From</span><input aria-label="Borrowed from date" onChange={(event) => { setFromDate(event.target.value); setPage(1); }} type="date" value={fromDate} /></label>
          <label className="admin-date-filter"><span>To</span><input aria-label="Borrowed to date" onChange={(event) => { setToDate(event.target.value); setPage(1); }} type="date" value={toDate} /></label>
          <label className="admin-filter-select admin-filter-select--sort">
            <span>Sort:</span>
            <select onChange={(event) => setSort(event.target.value)} value={sort}>
              <option value="newest">Newest first</option><option value="due">Due date</option>
            </select>
          </label>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table admin-borrowing-table">
            <thead><tr><th>Record ID</th><th>Member</th><th>Book</th><th>Borrowed</th><th>Due date</th><th>Returned</th><th>Status</th><th /></tr></thead>
            <tbody>
              {pagedLoans.map((loan, index) => (
                <tr key={loan.id}>
                  <td className="admin-mono">{loan.id}</td>
                  <td><span className="admin-member-cell"><AdminAvatar name={loan.member?.fullName ?? "Former member"} tone={index} /><Link className="admin-table-name" to={`/admin/members/${loan.memberId}`}>{loan.member?.fullName ?? "Former member"}</Link></span></td>
                  <td><Link className="admin-text-link" to={`/admin/books/${loan.bookId}`}>{loan.book?.title ?? "Removed title"}</Link></td>
                  <td>{formatDate(loan.borrowedAt)}</td><td>{formatDate(loan.dueAt)}</td><td>{loan.returnedAt ? formatDate(loan.returnedAt) : "—"}</td>
                  <td><AdminStatus status={loan.status}>{loan.status}</AdminStatus></td>
                  <td><Link aria-label={`View ${loan.id}`} className="admin-action-button" to={`/admin/borrowing/${loan.id}`}><Icon name="eye" size={15} /></Link></td>
                </tr>
              ))}
            </tbody>
          </table>
          {!pagedLoans.length && <AdminEmpty description="Try widening the date range or clearing one of the filters." title="No borrowing records found" action={<button className="admin-button admin-button--outline" onClick={clearFilters} type="button">Clear filters</button>} />}
        </div>
        <AdminPagination page={currentPage} pages={pages} pageSize={PAGE_SIZE} total={visibleLoans.length} onChange={setPage} />
      </section>
    </div>
  );
}

export default ManageBorrowing;
