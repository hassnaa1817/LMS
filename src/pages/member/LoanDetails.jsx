import { Link, useParams } from "react-router-dom";
import BookCover from "../../components/BookCover";
import Icon from "../../components/Icon";
import { useLibrary } from "../../context/useLibrary";
import { currency, dateKey, daysBetween, formatDate } from "../../utils/date";

function LoanDetails() {
  const { loanId } = useParams();
  const { loans, books, fines } = useLibrary();
  const loan = loans.find((item) => item.id === loanId);

  if (!loan) {
    return (
      <section className="empty-state empty-state--page">
        <span className="empty-state__icon">
          <Icon name="history" size={24} />
        </span>
        <h1>Record not found</h1>
        <p>This borrowing record may have been removed or belongs to another account.</p>
        <Link className="button button--primary" to="/history">
          Back to history
        </Link>
      </section>
    );
  }

  const book = books.find((item) => item.id === loan.bookId);
  if (!book) return null;
  const returned = Boolean(loan.returnedAt);
  const overdue = !returned && loan.dueAt < dateKey(new Date());
  const lateDays =
    returned && loan.returnedAt > loan.dueAt
      ? daysBetween(loan.returnedAt, loan.dueAt)
      : overdue
        ? daysBetween(dateKey(new Date()), loan.dueAt)
        : 0;
  const statusText = returned ? "Returned" : overdue ? "Overdue" : "On loan";
  const assessedFine = fines.filter((fine) => fine.borrowing_id === loan.id).reduce((sum, fine) => sum + Number(fine.amount || 0), 0);

  return (
    <div className="page-stack">
      <nav aria-label="Breadcrumb" className="breadcrumbs">
        <Link to="/history">Borrowing history</Link>
        <Icon name="chevron" size={14} />
        <span>Record details</span>
      </nav>
      <header className="page-title-row">
        <div>
          <span className="eyebrow">BORROWING RECORD</span>
          <h1>One for the reading log.</h1>
          <p>Review dates and status for this library loan.</p>
        </div>
        <span
          className={`status-pill status-pill--${
            returned ? "returned" : overdue ? "overdue" : "active"
          }`}
        >
          <span /> {statusText}
        </span>
      </header>
      <section className="loan-detail-card">
        <div className="loan-detail-card__book">
          <BookCover book={book} large />
          <div>
            <span className="catalog-book__category">{book.category}</span>
            <h2>{book.title}</h2>
            <p>{book.author}</p>
            <Link className="text-link" to={`/books/${book.id}`}>
              Book information <Icon name="arrow" size={14} />
            </Link>
          </div>
        </div>
        <div className="loan-timeline">
          <div className="loan-timeline__line" />
          <div className="loan-timeline__event">
            <span className="timeline-dot timeline-dot--done">
              <Icon name="check" size={13} />
            </span>
            <div>
              <span>Borrowed</span>
              <strong>{formatDate(loan.borrowedAt)}</strong>
            </div>
          </div>
          <div className={`loan-timeline__event ${overdue ? "is-late" : ""}`}>
            <span className="timeline-dot">
              <Icon name="calendar" size={13} />
            </span>
            <div>
              <span>Due date</span>
              <strong>{formatDate(loan.dueAt)}</strong>
            </div>
          </div>
          {returned && (
            <div className="loan-timeline__event">
              <span className="timeline-dot timeline-dot--done">
                <Icon name="check" size={13} />
              </span>
              <div>
                <span>Returned</span>
                <strong>{formatDate(loan.returnedAt)}</strong>
              </div>
            </div>
          )}
        </div>
        <div className="loan-detail-card__summary">
          <div>
            <span>Record number</span>
            <strong>#{loan.id.slice(-8).toUpperCase()}</strong>
          </div>
          <div>
            <span>Late status</span>
            <strong>{lateDays ? `${lateDays} days late` : "On time"}</strong>
          </div>
          <div>
            <span>Fine</span>
            <strong>{assessedFine ? currency(assessedFine) : lateDays ? "Assessed on return" : "No fine"}</strong>
          </div>
          {!returned && (
            <Link
              className="button button--primary"
              to={`/return?loan=${loan.id}`}
            >
              Return this book <Icon name="return" size={16} />
            </Link>
          )}
        </div>
      </section>
    </div>
  );
}

export default LoanDetails;
