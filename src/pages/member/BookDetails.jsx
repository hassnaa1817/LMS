import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import BookCover from "../../components/BookCover";
import Icon from "../../components/Icon";
import Modal from "../../components/Modal";
import { useLibrary } from "../../context/useLibrary";
import { addDays, dateKey, formatDate } from "../../utils/date";

function BookDetails() {
  const { bookId } = useParams();
  const { books, loading, error, activeLoans, borrowLimit, availableCopies, borrowBook } = useLibrary();
  const book = books.find((item) => item.id === bookId);
  const [dialog, setDialog] = useState(null);
  const [feedback, setFeedback] = useState("");

  if (loading && !book) return <p role="status">Loading book…</p>;
  if (!book) {
    return (
      <section className="empty-state empty-state--page">
        <span className="empty-state__icon">
          <Icon name="books" size={24} />
        </span>
        <h1>This book isn’t in the collection</h1>
        <p>It may have moved to another shelf. Browse the catalog to find a read.</p>
        <Link className="button button--primary" to="/books">
          Return to catalog
        </Link>
      </section>
    );
  }

  const available = availableCopies(book);
  const limitReached = activeLoans.length >= borrowLimit;
  const nextDueDate = dateKey(addDays(new Date(), 14));

  function beginBorrow() {
    setFeedback("");
    if (available < 1) {
      setFeedback("This title is currently borrowed. Try another book or check back soon.");
      setDialog("notice");
    } else if (limitReached) {
      setFeedback(
        "You have reached your borrowing limit of 2 books. Please return a book before borrowing another.",
      );
      setDialog("limit");
    } else {
      setDialog("confirm");
    }
  }

  async function confirmBorrow() {
    const result = await borrowBook(book);
    if (result.ok) setDialog("success");
    else {
      setFeedback(result.message);
      setDialog(result.reason === "limit" ? "limit" : "notice");
    }
  }

  return (
    <div className="page-stack">
      <nav aria-label="Breadcrumb" className="breadcrumbs">
        <Link to="/books">Browse books</Link>
        <Icon name="chevron" size={14} />
        <span>{book.title}</span>
      </nav>
      {error && <div className="form-alert form-alert--error" role="alert">{error}</div>}
      <section className="book-detail">
        <div className="book-detail__cover">
          <BookCover book={book} large />
          <span className="detail-edition">PRESIDENT UNIVERSITY LIBRARY · {book.year}</span>
        </div>
        <div className="book-detail__main">
          <span className="eyebrow">{book.category.toUpperCase()}</span>
          <h1>{book.title}</h1>
          <p className="book-detail__author">by {book.author}</p>
          <div className="book-detail__availability">
            <span
              className={`availability-badge ${
                available > 0
                  ? "availability-badge--available"
                  : "availability-badge--borrowed"
              }`}
            >
              <span />
              {available > 0
                ? `${available} of ${book.stock} copies available`
                : "All copies are currently borrowed"}
            </span>
            <span className="book-detail__isbn">ISBN {book.isbn}</span>
          </div>
          <div className="book-detail__rule" />
          <h2>About this book</h2>
          <p className="book-detail__synopsis">{book.synopsis}</p>
          <div className="book-facts">
            <div>
              <span>Published</span>
              <strong>{book.year}</strong>
            </div>
            <div>
              <span>Borrowing period</span>
              <strong>14 days</strong>
            </div>
            <div>
              <span>Copies in library</span>
              <strong>{book.stock}</strong>
            </div>
          </div>
          <div className="book-detail__actions">
            <button
              className="button button--primary button--large"
              onClick={beginBorrow}
              type="button"
            >
              <Icon name="books" size={17} />
              {available < 1
                ? "Currently unavailable"
                : limitReached
                  ? "Borrowing limit reached"
                  : "Borrow this book"}
            </button>
            <span className="borrow-limit-note">
              <Icon name="check" size={15} />
              {activeLoans.length} of {borrowLimit} books borrowed
            </span>
          </div>
          {limitReached && (
            <div className="limit-message" role="status">
              <strong>You’ve reached your borrowing limit.</strong>
              <span>Return a book before choosing another.</span>
              <Link to="/return">Go to returns <Icon name="arrow" size={14} /></Link>
            </div>
          )}
        </div>
      </section>
      <section className="detail-footnote">
        <Icon name="sparkles" size={18} />
        <p>
          Books are a shared resource. Please return this title by its due date
          so another reader can enjoy it next.
        </p>
      </section>

      {dialog === "confirm" && (
        <Modal
          footer={
            <>
              <button
                className="button button--quiet"
                onClick={() => setDialog(null)}
                type="button"
              >
                Not now
              </button>
              <button
                className="button button--primary"
                onClick={confirmBorrow}
                type="button"
              >
                Confirm borrow <Icon name="chevron" size={15} />
              </button>
            </>
          }
          onClose={() => setDialog(null)}
          title="Borrow this book?"
        >
          <div className="confirm-book">
            <div className="confirm-book__cover">
              <BookCover book={book} />
            </div>
            <div>
              <strong>{book.title}</strong>
              <span>{book.author}</span>
              <small>1 copy will be reserved for your account.</small>
            </div>
          </div>
          <div className="due-preview">
            <Icon name="calendar" size={18} />
            <span>
              <small>Return by</small>
              <strong>{formatDate(nextDueDate)}</strong>
            </span>
            <span className="due-preview__duration">14 days</span>
          </div>
          <p className="dialog-note">
            You can borrow up to 2 books at a time. Any applicable fine is recorded on your account.
          </p>
        </Modal>
      )}
      {(dialog === "notice" || dialog === "limit") && (
        <Modal
          footer={
            <>
              <button
                className="button button--quiet"
                onClick={() => setDialog(null)}
                type="button"
              >
                Close
              </button>
              {dialog === "limit" ? (
                <Link className="button button--primary" to="/return">
                  Return a book <Icon name="arrow" size={15} />
                </Link>
              ) : (
                <Link className="button button--primary" to="/books">
                  Browse available books <Icon name="arrow" size={15} />
                </Link>
              )}
            </>
          }
          onClose={() => setDialog(null)}
          title={dialog === "limit" ? "Your shelf is full" : "Not available just yet"}
        >
          <div className="notice-content">
            <span className="notice-icon">
              <Icon name={dialog === "limit" ? "books" : "clock"} size={22} />
            </span>
            <p>{feedback}</p>
            {dialog === "limit" && (
              <Link className="text-link" to="/history">
                View borrowing history <Icon name="arrow" size={14} />
              </Link>
            )}
          </div>
        </Modal>
      )}
      {dialog === "success" && (
        <Modal
          footer={
            <Link className="button button--primary" to="/history">
              View borrowing history <Icon name="arrow" size={15} />
            </Link>
          }
          onClose={() => setDialog(null)}
          title="A new chapter begins"
        >
          <div className="success-content">
            <span className="success-orb">
              <Icon name="check" size={23} />
            </span>
            <p>
              <strong>{book.title}</strong> is now on your shelf.
            </p>
            <div className="due-preview">
              <Icon name="calendar" size={18} />
              <span>
                <small>Please return by</small>
                <strong>{formatDate(nextDueDate)}</strong>
              </span>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

export default BookDetails;
