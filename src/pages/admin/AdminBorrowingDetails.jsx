import { Link, useParams } from "react-router-dom";
import { AdminPageIntro, AdminStatus } from "../../components/admin/AdminUI";
import BookCover from "../../components/BookCover";
import Icon from "../../components/Icon";
import { useAdmin } from "../../context/useAdmin";
import { currency, dateKey, daysBetween, formatDate } from "../../utils/date";

function AdminBorrowingDetails() {
  const { loanId } = useParams();
  const { loans, fines } = useAdmin();
  const loan = loans.find((item) => item.id === loanId);

  if (!loan) {
    return (
      <div className="admin-page-stack">
        <section className="admin-panel admin-not-found">
          <span className="admin-empty__icon"><Icon name="history" size={20} /></span>
          <h2>This borrowing record wasn’t found</h2>
          <p>It may have been removed or its identifier may be incorrect.</p>
          <Link className="admin-button admin-button--primary" to="/admin/borrowing">Back to records</Link>
        </section>
      </div>
    );
  }

  const lateDays = loan.returnedAt
    ? loan.daysLate
    : loan.status === "Overdue"
      ? daysBetween(dateKey(new Date()), loan.dueAt)
      : 0;
  const fine = fines.filter((entry) => entry.borrowing_id === loan.id).reduce((sum, entry) => sum + Number(entry.amount || 0), 0);

  return (
    <div className="admin-page-stack">
      <div className="admin-back-link"><Link to="/admin/borrowing"><Icon name="chevron" size={14} className="admin-chevron-left" /> Borrowing records</Link><span>/</span><span>{loan.id}</span></div>
      <AdminPageIntro
        description="Review member, book, and due-date details for this circulation record."
        eyebrow="CIRCULATION RECORD"
        title="Borrowing details"
        action={<AdminStatus status={loan.status}>{loan.status}</AdminStatus>}
      />
      <section className="admin-record-detail-grid">
        <article className="admin-panel admin-record-summary">
          <div className="admin-record-summary__head"><span className="admin-record-id">{loan.id}</span><AdminStatus status={loan.status}>{loan.status}</AdminStatus></div>
          <h3>Transaction timeline</h3>
          <div className="admin-timeline">
            <div className="admin-timeline__step"><span className="admin-timeline__dot admin-timeline__dot--done"><Icon name="check" size={12} /></span><div><strong>Book checked out</strong><small>{formatDate(loan.borrowedAt)}</small></div></div>
            <div className="admin-timeline__step"><span className={`admin-timeline__dot${loan.status === "Overdue" ? " admin-timeline__dot--late" : " admin-timeline__dot--done"}`}><Icon name={loan.status === "Overdue" ? "warning" : "calendar"} size={12} /></span><div><strong>Due date</strong><small>{formatDate(loan.dueAt)}</small></div></div>
            <div className="admin-timeline__step"><span className={`admin-timeline__dot${loan.returnedAt ? " admin-timeline__dot--done" : ""}`}><Icon name={loan.returnedAt ? "check" : "clock"} size={12} /></span><div><strong>{loan.returnedAt ? "Book returned" : "Awaiting return"}</strong><small>{loan.returnedAt ? formatDate(loan.returnedAt) : "Not yet returned"}</small></div></div>
          </div>
          <div className="admin-record-id-row"><span>Record ID</span><strong className="admin-mono">{loan.id}</strong></div>
        </article>
        <article className="admin-panel admin-record-fine">
          <span className="admin-eyebrow">RETURN & FINE</span>
          <h3>{fine > 0 ? "Fine assessment" : "No fine due"}</h3>
          {fine > 0 ? (
            <div className="admin-fine-breakdown">
              <div><span>Days overdue</span><strong>{lateDays} days</strong></div>
              <div><span>Assessed fine</span><strong>{currency(fine)}</strong></div>
              <div className="admin-fine-breakdown__total"><span>Total fine</span><strong>{currency(fine)}</strong></div>
            </div>
          ) : <p>{loan.returnedAt ? "No fine was recorded for this return." : loan.status === "Overdue" ? "Any applicable fine will be assessed when the book is returned." : "The book is due by the date shown."}</p>}
          {loan.status !== "Returned" && <Link className="admin-button admin-button--primary admin-button--wide" to={`/admin/returns?loan=${loan.id}`}><Icon name="return" size={15} /> Process return</Link>}
        </article>
      </section>
      <div className="admin-record-detail-grid">
        <section className="admin-panel admin-linked-record">
          <span className="admin-eyebrow">MEMBER</span>
          <div className="admin-linked-record__body">
            <span className="admin-avatar admin-avatar--tone-1">{loan.member?.fullName.split(" ").map((part) => part[0]).join("") ?? "M"}</span>
            <div><strong>{loan.member?.fullName ?? "Former member"}</strong><span>{loan.member?.email ?? "Member no longer in directory"}</span><small>{loan.member?.id}</small></div>
          </div>
          {loan.member && <Link className="admin-inline-link" to={`/admin/members/${loan.memberId}`}>Open member profile <Icon name="arrow" size={13} /></Link>}
        </section>
        <section className="admin-panel admin-linked-record">
          <span className="admin-eyebrow">BOOK</span>
          <div className="admin-linked-record__body">
            {loan.book && <span className="admin-linked-record__cover"><BookCover book={loan.book} /></span>}
            <div><strong>{loan.book?.title ?? "Removed title"}</strong><span>{loan.book?.author ?? "—"}</span><small>ISBN {loan.book?.isbn ?? "—"}</small></div>
          </div>
          {loan.book && <Link className="admin-inline-link" to={`/admin/books/${loan.bookId}`}>Open book record <Icon name="arrow" size={13} /></Link>}
        </section>
      </div>
    </div>
  );
}

export default AdminBorrowingDetails;
