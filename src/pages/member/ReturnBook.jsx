import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import BookCover from "../../components/BookCover";
import Icon from "../../components/Icon";
import Modal from "../../components/Modal";
import { useLibrary } from "../../context/useLibrary";
import { books } from "../../data/books";
import { currency, dateKey, daysBetween, formatDate } from "../../utils/date";

function ReturnBook() {
  const { activeLoans, finePerDay, returnBook } = useLibrary();
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedLoanId, setSelectedLoanId] = useState(
    () => searchParams.get("loan") ?? "",
  );
  const [receipt, setReceipt] = useState(null);
  const [error, setError] = useState("");
  const today = dateKey(new Date());
  const selectedLoan =
    activeLoans.find((item) => item.id === selectedLoanId) ?? null;

  function dismissReturn() {
    setSelectedLoanId("");
    if (searchParams.has("loan")) {
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete("loan");
      setSearchParams(nextParams, { replace: true });
    }
  }

  function confirmReturn() {
    if (!selectedLoan) return;
    const result = returnBook(selectedLoan.id);
    if (!result.ok) {
      setError(result.message);
      dismissReturn();
      return;
    }
    setError("");
    dismissReturn();
    setReceipt(result.receipt);
  }

  const selectedBook = selectedLoan
    ? books.find((book) => book.id === selectedLoan.bookId)
    : null;
  const receiptBook = receipt
    ? books.find((book) => book.id === receipt.bookId)
    : null;

  return (
    <div className="page-stack">
      <header className="page-title-row">
        <div>
          <span className="eyebrow">A THOUGHTFUL NEXT STEP</span>
          <h1>Return a book</h1>
          <p>Bring a good read back, ready for the next person.</p>
        </div>
        <Link className="text-link" to="/history">
          <Icon name="history" size={16} /> View history
        </Link>
      </header>

      <section className="return-intro">
        <span className="return-intro__icon">
          <Icon name="return" size={22} />
        </span>
        <div>
          <strong>A simple return makes room for another story.</strong>
          <span>
            Choose a book below to review its due date and any applicable fine
            before confirming.
          </span>
        </div>
        <span className="return-intro__fine">
          <Icon name="clock" size={15} /> $2 / day overdue
        </span>
      </section>

      {error && (
        <div className="form-alert form-alert--error" role="alert">
          <Icon name="close" size={16} /> {error}
        </div>
      )}

      {activeLoans.length ? (
        <div className="return-list">
          {activeLoans.map((loan) => {
            const book = books.find((item) => item.id === loan.bookId);
            if (!book) return null;
            const overdue = loan.dueAt < today;
            const daysLate = overdue ? daysBetween(today, loan.dueAt) : 0;
            return (
              <article className="return-card" key={loan.id}>
                <div className="return-card__cover">
                  <BookCover book={book} />
                </div>
                <div className="return-card__details">
                  <span className="catalog-book__category">{book.category}</span>
                  <h2>{book.title}</h2>
                  <p>{book.author}</p>
                  <div className="return-card__dates">
                    <span>
                      <Icon name="calendar" size={15} />
                      Due {formatDate(loan.dueAt)}
                    </span>
                    <span>
                      <Icon name="clock" size={15} />
                      {overdue
                        ? `${daysLate} ${daysLate === 1 ? "day" : "days"} overdue`
                        : `${daysBetween(loan.dueAt, today)} days remaining`}
                    </span>
                  </div>
                </div>
                <div className="return-card__status">
                  {overdue ? (
                    <>
                      <span className="status-pill status-pill--overdue">
                        <span /> Overdue
                      </span>
                      <strong>{currency(daysLate * finePerDay)} fine</strong>
                    </>
                  ) : (
                    <span className="status-pill status-pill--active">
                      <span /> On loan
                    </span>
                  )}
                  <button
                    className="button button--secondary"
                    onClick={() => setSelectedLoanId(loan.id)}
                    type="button"
                  >
                    Start return <Icon name="chevron" size={15} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <section className="empty-state">
          <span className="empty-state__icon">
            <Icon name="check" size={24} />
          </span>
          <h2>Nothing to return right now.</h2>
          <p>All your borrowed books have found their way back to the shelves.</p>
          <Link className="button button--primary" to="/books">
            Find another read <Icon name="arrow" size={15} />
          </Link>
        </section>
      )}

      {selectedLoan && selectedBook && (
        <Modal
          className="return-dialog"
          footer={
            <>
              <button
                className="button button--quiet"
                onClick={dismissReturn}
                type="button"
              >
                Cancel
              </button>
              <button
                className="button button--primary"
                onClick={confirmReturn}
                type="button"
              >
                Confirm return <Icon name="check" size={16} />
              </button>
            </>
          }
          onClose={dismissReturn}
          title="Review your return"
        >
          <div className="confirm-book">
            <div className="confirm-book__cover">
              <BookCover book={selectedBook} />
            </div>
            <div>
              <strong>{selectedBook.title}</strong>
              <span>{selectedBook.author}</span>
              <small>Borrowed {formatDate(selectedLoan.borrowedAt)}</small>
            </div>
          </div>
          <div className="receipt-lines">
            <div>
              <span>Due date</span>
              <strong>{formatDate(selectedLoan.dueAt)}</strong>
            </div>
            <div>
              <span>Return date</span>
              <strong>{formatDate(today)}</strong>
            </div>
            {selectedLoan.dueAt < today ? (
              <>
                <div>
                  <span>Days overdue</span>
                  <strong>{daysBetween(today, selectedLoan.dueAt)} days</strong>
                </div>
                <div>
                  <span>Daily fine</span>
                  <strong>{currency(finePerDay)} / day</strong>
                </div>
                <div className="receipt-lines__total">
                  <span>Total fine</span>
                  <strong>
                    {currency(
                      daysBetween(today, selectedLoan.dueAt) * finePerDay,
                    )}
                  </strong>
                </div>
              </>
            ) : (
              <div className="receipt-lines__no-fine">
                <Icon name="check" size={16} />
                <strong>No fine — returned on time</strong>
              </div>
            )}
          </div>
          <p className="dialog-note">
            Confirming this return updates your borrowing record and makes the
            book available to other members.
          </p>
        </Modal>
      )}

      {receipt && receiptBook && (
        <Modal
          className="receipt-dialog"
          footer={
            <button
              className="button button--primary"
              onClick={() => setReceipt(null)}
              type="button"
            >
              Done <Icon name="check" size={16} />
            </button>
          }
          onClose={() => setReceipt(null)}
          title="Return confirmed"
        >
          <div className="receipt-success">
            <span className="success-orb">
              <Icon name="check" size={22} />
            </span>
            <div>
              <strong>{receiptBook.title}</strong>
              <span>Thank you for bringing this book back.</span>
            </div>
          </div>
          <div className="receipt-paper">
            <div className="receipt-paper__heading">
              <span>PRESIDENT UNIVERSITY LIBRARY</span>
              <small>RETURN RECEIPT</small>
            </div>
            <div className="receipt-lines">
              <div>
                <span>Returned on</span>
                <strong>{formatDate(receipt.returnedAt)}</strong>
              </div>
              <div>
                <span>Original due date</span>
                <strong>{formatDate(receipt.dueAt)}</strong>
              </div>
              {receipt.daysLate > 0 && (
                <>
                  <div>
                    <span>{receipt.daysLate} overdue days × $2.00</span>
                    <strong>{currency(receipt.fine)}</strong>
                  </div>
                  <div className="receipt-lines__total">
                    <span>Fine due</span>
                    <strong>{currency(receipt.fine)}</strong>
                  </div>
                </>
              )}
              {receipt.daysLate === 0 && (
                <div className="receipt-lines__no-fine">
                  <Icon name="check" size={16} />
                  <strong>No fine</strong>
                </div>
              )}
            </div>
            <p>Keep this receipt for your records.</p>
          </div>
          <Link className="receipt-history-link" to="/history">
            View updated borrowing history <Icon name="arrow" size={14} />
          </Link>
        </Modal>
      )}
    </div>
  );
}

export default ReturnBook;
