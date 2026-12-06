import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AdminPageIntro, AdminStatus } from "../../components/admin/AdminUI";
import Icon from "../../components/Icon";
import { useAdmin } from "../../context/useAdmin";
import { currency, dateKey, formatDate } from "../../utils/date";

const reportTypes = [
  "Book inventory",
  "Borrowing",
  "Returns",
  "Overdue",
  "Member activity",
];

function Reports() {
  const { books, members, loans, fines, activeLoans, availableCopies } = useAdmin();
  const today = new Date();
  const [reportType, setReportType] = useState("Borrowing");
  const [fromDate, setFromDate] = useState(dateKey(new Date(today.getFullYear(), today.getMonth(), 1)));
  const [toDate, setToDate] = useState(dateKey(today));
  const [category, setCategory] = useState("All categories");
  const [downloaded, setDownloaded] = useState(false);

  const dateLoans = useMemo(
    () =>
      loans.filter((loan) => {
        const activityDate =
          reportType === "Returns" ? loan.returnedAt : loan.borrowedAt;
        return activityDate && activityDate >= fromDate && activityDate <= toDate;
      }),
    [fromDate, loans, reportType, toDate],
  );
  const reportLoans = dateLoans.filter((loan) => {
    if (reportType === "Overdue") return loan.status === "Overdue";
    if (reportType === "Returns") return Boolean(loan.returnedAt);
    if (reportType === "Borrowing") return true;
    return false;
  });
  const totalCopies = books.reduce((sum, book) => sum + book.stock, 0);
  const availableCount = books.reduce((sum, book) => sum + availableCopies(book), 0);
  const returnedCount = loans.filter(
    (loan) =>
      loan.returnedAt &&
      loan.returnedAt >= fromDate &&
      loan.returnedAt <= toDate,
  ).length;
  const overdueCount = activeLoans.filter((loan) => loan.status === "Overdue").length;
  const fineTotal = fines.reduce((sum, fine) => sum + Number(fine.amount || 0), 0);
  const categoryRows = books
    .filter((book) => category === "All categories" || book.category === category)
    .reduce((groups, book) => {
      const current = groups.find((group) => group.name === book.category);
      if (current) {
        current.titles += 1;
        current.copies += book.stock;
      } else {
        groups.push({ name: book.category, titles: 1, copies: book.stock });
      }
      return groups;
    }, [])
    .sort((a, b) => b.copies - a.copies);
  const maxCategory = Math.max(1, ...categoryRows.map((row) => row.copies));
  const currentReport =
    reportType === "Book inventory"
      ? books.filter((book) => category === "All categories" || book.category === category).map((book) => ({
          id: book.id,
          first: book.title,
          second: book.author,
          date: `${book.year}`,
          status: `${availableCopies(book)} / ${book.stock} available`,
        }))
      : reportType === "Member activity"
        ? members.filter((member) => member.joinedAt >= fromDate && member.joinedAt <= toDate).map((member) => ({
            id: member.id,
            first: member.fullName,
            date: formatDate(member.joinedAt),
            status: member.status,
          }))
        : reportLoans.map((loan) => ({
            id: loan.id,
            first: loan.member?.fullName ?? "Former member",
            second: loan.book?.title ?? "Removed title",
            date: formatDate(
              reportType === "Returns" ? loan.returnedAt : loan.borrowedAt,
            ),
            status: loan.status,
          }));

  function exportCsv() {
    const header = reportType === "Member activity"
      ? ["Record", "Member", "Date", "Status"]
      : ["Record", "Member or title", "Book or author", "Date", "Status"];
    const rows = currentReport.map((row) => reportType === "Member activity"
      ? [row.id, row.first, row.date, row.status]
      : [row.id, row.first, row.second, row.date, row.status]);
    const csv = [header, ...rows]
      .map((row) => row.map((field) => `"${String(field).replaceAll('"', '""')}"`).join(","))
      .join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `president-university-${reportType.toLowerCase().replaceAll(" ", "-")}.csv`;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 3500);
  }

  return (
    <div className="admin-page-stack">
      <AdminPageIntro
        description="A clear view of circulation, inventory, and the community your library serves."
        eyebrow="INSIGHTS & ANALYTICS"
        title="Library reports"
        action={<button className="admin-button admin-button--outline" onClick={exportCsv} type="button"><Icon name="download" size={15} /> Export CSV</button>}
      />
      {downloaded && <div className="admin-flash" role="status"><Icon name="check" size={16} /> Your CSV report is ready.</div>}
      <section className="admin-panel admin-report-filters">
        <div className="admin-report-types" role="group" aria-label="Report category">
          {reportTypes.map((type) => (
            <button
              aria-pressed={reportType === type}
              className={reportType === type ? "admin-report-type admin-report-type--active" : "admin-report-type"}
              key={type}
              onClick={() => setReportType(type)}
              type="button"
            >
              {type}
            </button>
          ))}
        </div>
        <div className="admin-report-filter-row">
          <label className="admin-date-filter"><span>From</span><input aria-label="Report from date" onChange={(event) => setFromDate(event.target.value)} type="date" value={fromDate} /></label>
          <label className="admin-date-filter"><span>To</span><input aria-label="Report to date" onChange={(event) => setToDate(event.target.value)} type="date" value={toDate} /></label>
          <label className="admin-filter-select">
            <Icon name="filter" size={15} /><span className="visually-hidden">Filter inventory category</span>
            <select onChange={(event) => setCategory(event.target.value)} value={category}>
              <option>All categories</option>
              {[...new Set(books.map((book) => book.category))].map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <span className="admin-report-range">Reporting period · {formatDate(fromDate)} — {formatDate(toDate)}</span>
        </div>
      </section>

      <div className="admin-stats-grid admin-stats-grid--four">
        <article className="admin-report-stat"><span>Books in collection</span><strong>{totalCopies.toLocaleString()}</strong><small>{books.length} unique titles</small></article>
        <article className="admin-report-stat"><span>Available copies</span><strong>{availableCount.toLocaleString()}</strong><small>{totalCopies ? Math.round((availableCount / totalCopies) * 100) : 0}% of inventory</small></article>
        <article className="admin-report-stat"><span>Returns in period</span><strong>{returnedCount}</strong><small>For selected report range</small></article>
        <article className="admin-report-stat admin-report-stat--rose"><span>Overdue books</span><strong>{overdueCount}</strong><small>{currency(fineTotal)} in assessed fines</small></article>
      </div>

      <div className="admin-dashboard-grid admin-reports-grid">
        <section className="admin-panel admin-report-chart">
          <div className="admin-panel__heading"><div><span className="admin-eyebrow">COLLECTION MIX</span><h3>Inventory by category</h3></div><label className="admin-select-compact"><span className="visually-hidden">Filter report category</span><select onChange={(event) => setCategory(event.target.value)} value={category}><option>All categories</option>{[...new Set(books.map((book) => book.category))].map((item) => <option key={item}>{item}</option>)}</select></label></div>
          <div className="admin-category-chart">
            {categoryRows.map((row, index) => (
              <div className="admin-category-chart__row" key={row.name}>
                <span>{row.name}</span>
                <div><i className={`admin-category-chart__bar admin-category-chart__bar--${index % 4}`} style={{ width: `${Math.max(7, (row.copies / maxCategory) * 100)}%` }} /></div>
                <strong>{row.copies}</strong><small>{row.titles} titles</small>
              </div>
            ))}
            {!categoryRows.length && <span className="admin-table-empty">No inventory in this category.</span>}
          </div>
        </section>
        <section className="admin-panel admin-report-insight">
          <span className="admin-eyebrow">A NOTE FROM THE DATA</span>
          <span className="admin-report-insight__icon"><Icon name="sparkles" size={21} /></span>
          <h3>Your collection is finding its readers.</h3>
          <p>Fiction and technology continue to lead circulation. Consider refreshing popular titles while keeping a few copies available for walk-in readers.</p>
          <Link className="admin-inline-link" to="/admin/books?availability=low">Review low-availability titles <Icon name="arrow" size={13} /></Link>
        </section>
        <section className="admin-panel admin-report-results">
          <div className="admin-panel__heading"><div><span className="admin-eyebrow">REPORT DATA</span><h3>{reportType}</h3></div><span className="admin-panel__period">{currentReport.length} rows</span></div>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>{reportType === "Member activity" ? "Member" : "Record / title"}</th>{reportType !== "Member activity" && <th>Member / author</th>}<th>Date</th><th>Status / inventory</th><th /></tr></thead>
              <tbody>
                {currentReport.map((row) => (
                  <tr key={row.id}><td>{row.first}</td>{reportType !== "Member activity" && <td>{row.second}</td>}<td>{row.date}</td><td>{reportType === "Book inventory" || reportType === "Member activity" ? <span>{row.status}</span> : <AdminStatus status={row.status}>{row.status}</AdminStatus>}</td><td>{row.id.startsWith("LN-") ? <Link className="admin-action-button" aria-label={`View ${row.id}`} to={`/admin/borrowing/${row.id}`}><Icon name="eye" size={14} /></Link> : null}</td></tr>
                ))}
              </tbody>
            </table>
            {!currentReport.length && <div className="admin-table-empty">No records match this period. Adjust the dates to see more results.</div>}
          </div>
        </section>
      </div>
    </div>
  );
}

export default Reports;
