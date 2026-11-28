import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  AdminAvatar,
  AdminEmpty,
  AdminPageIntro,
  AdminStatus,
} from "../../components/admin/AdminUI";
import BookCover from "../../components/BookCover";
import Icon from "../../components/Icon";
import Modal from "../../components/Modal";
import { useAdmin } from "../../context/useAdmin";
import { addDays, currency, dateKey, daysBetween, formatDate } from "../../utils/date";

function ManageReturns() {
  const { activeLoans, fines, markReturned } = useAdmin();
  const [searchParams, setSearchParams] = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("search") ?? "");
  const [selectedLoanId, setSelectedLoanId] = useState(searchParams.get("loan") ?? "");
  const [receipt, setReceipt] = useState(null);
  const [error, setError] = useState("");
  const today = dateKey(new Date());
  const overdueLoans = activeLoans.filter((loan) => loan.status === "Overdue");
  const sortedLoans = useMemo(
    () =>
      activeLoans
        .filter((loan) =>
          `${loan.member?.fullName ?? ""} ${loan.book?.title ?? ""} ${loan.id}`
            .toLowerCase()
            .includes(query.trim().toLowerCase()),
        )
        .sort((a, b) => a.dueAt.localeCompare(b.dueAt)),
    [activeLoans, query],
  );
  const selectedLoan =
    activeLoans.find((loan) => loan.id === selectedLoanId) ?? null;
  const selectedDaysLate = selectedLoan
    ? daysBetween(today, selectedLoan.dueAt)
    : 0;

  function dismissConfirmation() {
    setSelectedLoanId("");
    if (searchParams.has("loan")) {
      const next = new URLSearchParams(searchParams);
      next.delete("loan");
      setSearchParams(next, { replace: true });
    }
  }

  async function confirmReturn() {
    if (!selectedLoan) return;
    const result = await markReturned(selectedLoan.id);
    if (!result.ok) {
      setError(result.message);
      dismissConfirmation();
      return;
    }
    setError("");
    dismissConfirmation();
    setReceipt(result.receipt);
  }

  return (
    <div className="admin-page-stack">
      <AdminPageIntro
        description="Review books on loan, resolve overdue returns, and issue accurate fine receipts."
        eyebrow="RETURNS & FINES"
        title="Return management"
      />
      {error && <div className="admin-flash admin-flash--warning" role="alert"><Icon name="warning" size={16} />{error}</div>}
      <div className="admin-return-overview">
        <div><span className="admin-return-overview__icon"><Icon name="history" size={18} /></span><span>Currently on loan</span><strong>{activeLoans.length}</strong><small>Across {new Set(activeLoans.map((loan) => loan.memberId)).size} members</small></div>
        <div className={overdueLoans.length ? "admin-return-overview__alert" : ""}><span className="admin-return-overview__icon admin-return-overview__icon--rose"><Icon name="warning" size={18} /></span><span>Overdue books</span><strong>{overdueLoans.length}</strong><small>{overdueLoans.length ? "Fine is assessed using the configured library rate" : "No overdue returns right now"}</small></div>
        <div><span className="admin-return-overview__icon admin-return-overview__icon--lavender"><Icon name="calendar" size={18} /></span><span>Due in 3 days</span><strong>{activeLoans.filter((loan) => loan.dueAt >= today && loan.dueAt <= dateKey(addDays(new Date(), 3))).length}</strong><small>Proactive return reminders</small></div>
      </div>
      <section className="admin-panel admin-list-panel">
        <div className="admin-list-toolbar">
          <label className="admin-search-field">
            <Icon name="search" size={17} /><span className="visually-hidden">Search member, book or record</span>
            <input onChange={(event) => setQuery(event.target.value)} placeholder="Search member, book, or record ID..." value={query} />
            {query && <button aria-label="Clear return search" onClick={() => setQuery("")} type="button"><Icon name="close" size={14} /></button>}
          </label>
          <span className="admin-panel__period"><Icon name="clock" size={14} /> {fines.length} assessed fines</span>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table admin-returns-table">
            <thead><tr><th>Member</th><th>Book</th><th>Borrowed</th><th>Due date</th><th>Days overdue</th><th>Return status</th><th>Fine to date</th><th /></tr></thead>
            <tbody>
              {sortedLoans.map((loan, index) => {
                const lateDays = loan.status === "Overdue" ? daysBetween(today, loan.dueAt) : 0;
                return (
                  <tr key={loan.id}>
                    <td><span className="admin-member-cell"><AdminAvatar name={loan.member?.fullName ?? "Former member"} tone={index} /><Link className="admin-table-name" to={`/admin/members/${loan.memberId}`}>{loan.member?.fullName ?? "Former member"}</Link></span></td>
                    <td><Link className="admin-text-link" to={`/admin/books/${loan.bookId}`}>{loan.book?.title ?? "Removed title"}</Link></td>
                    <td>{formatDate(loan.borrowedAt)}</td><td>{formatDate(loan.dueAt)}</td>
                    <td>{lateDays ? <strong className="admin-text-danger">{lateDays} days</strong> : "—"}</td>
                    <td><AdminStatus status={loan.status}>{loan.status}</AdminStatus></td>
                    <td>{(fines.filter((fine) => fine.borrowing_id === loan.id).reduce((sum, fine) => sum + Number(fine.amount || 0), 0)) ? currency(fines.filter((fine) => fine.borrowing_id === loan.id).reduce((sum, fine) => sum + Number(fine.amount || 0), 0)) : lateDays ? "Assessed on return" : "—"}</td>
                    <td><button className={`admin-button admin-button--small${lateDays ? " admin-button--primary" : " admin-button--outline"}`} onClick={() => setSelectedLoanId(loan.id)} type="button"><Icon name="return" size={14} /> Process return</button></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!sortedLoans.length && <AdminEmpty description="Try searching by another member, book title, or record ID." title="No active returns match" />}
        </div>
      </section>

      {selectedLoan && (
        <Modal
          className="admin-return-modal"
          footer={(
            <>
              <button className="admin-button admin-button--quiet" onClick={dismissConfirmation} type="button">Cancel</button>
              <button className="admin-button admin-button--primary" onClick={confirmReturn} type="button"><Icon name="check" size={15} /> Confirm return</button>
            </>
          )}
          onClose={dismissConfirmation}
          title="Confirm book return"
        >
          <div className="admin-return-member">
            <AdminAvatar name={selectedLoan.member?.fullName ?? "Former member"} tone={1} />
            <div><strong>{selectedLoan.member?.fullName ?? "Former member"}</strong><span>{selectedLoan.member?.id ?? selectedLoan.memberId}</span></div>
          </div>
          <div className="admin-return-book">
            {selectedLoan.book && <BookCover book={selectedLoan.book} />}
            <div><strong>{selectedLoan.book?.title ?? "Removed title"}</strong><span>{selectedLoan.book?.author ?? "—"}</span><small>Borrowed {formatDate(selectedLoan.borrowedAt)}</small></div>
          </div>
          <div className="admin-receipt-lines">
            <div><span>Due date</span><strong>{formatDate(selectedLoan.dueAt)}</strong></div>
            <div><span>Actual return date</span><strong>{formatDate(today)}</strong></div>
            {selectedDaysLate > 0 ? (
              <>
                <div><span>Days overdue</span><strong>{selectedDaysLate} days</strong></div>
                <div className="admin-receipt-lines__total"><span>Fine</span><strong>Assessed at return</strong></div>
              </>
            ) : <div className="admin-receipt-lines__clear"><Icon name="check" size={15} /><strong>No overdue days</strong></div>}
          </div>
          <p className="admin-modal-note">Confirming this return updates the circulation record and makes the copy available again.</p>
        </Modal>
      )}

      {receipt && (
        <Modal
          className="admin-receipt-modal"
          footer={<button className="admin-button admin-button--primary" onClick={() => setReceipt(null)} type="button">Done <Icon name="check" size={15} /></button>}
          onClose={() => setReceipt(null)}
          title="Return receipt"
        >
          <div className="admin-receipt-success"><span><Icon name="check" size={19} /></span><div><strong>Return recorded</strong><small>{receipt.book?.title ?? "Book"} · {receipt.member?.fullName ?? "Member"}</small></div></div>
          <div className="admin-receipt-paper">
            <div className="admin-receipt-paper__head"><strong>PRESIDENT UNIVERSITY LIBRARY</strong><span>RETURN RECEIPT</span></div>
            <div className="admin-receipt-lines">
              <div><span>Record ID</span><strong>{receipt.id}</strong></div>
              <div><span>Returned on</span><strong>{formatDate(receipt.returnedAt)}</strong></div>
              <div><span>Original due date</span><strong>{formatDate(receipt.dueAt)}</strong></div>
              {receipt.daysLate > 0 ? (
                <>
                  <div><span>{receipt.daysLate} overdue days</span><strong>{currency(receipt.fine)}</strong></div>
                  <div className="admin-receipt-lines__total"><span>Total fine</span><strong>{currency(receipt.fine)}</strong></div>
                </>
              ) : <div className="admin-receipt-lines__clear"><Icon name="check" size={15} /><strong>No Fine</strong></div>}
            </div>
            <p>Thank you for keeping the collection in circulation.</p>
          </div>
          <Link className="admin-inline-link" to={`/admin/borrowing/${receipt.id}`}>Open borrowing record <Icon name="arrow" size={13} /></Link>
        </Modal>
      )}
    </div>
  );
}

export default ManageReturns;
