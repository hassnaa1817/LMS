import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import BookCover from "../../components/BookCover";
import Icon from "../../components/Icon";
import { useLibrary } from "../../context/useLibrary";
import { books } from "../../data/books";
import { dateKey, formatDate } from "../../utils/date";

function getLoanStatus(loan) {
  if (loan.returnedAt) {
    return loan.returnedAt > loan.dueAt ? "returned-late" : "returned";
  }
  if (loan.dueAt < dateKey(new Date())) return "overdue";
  return "active";
}

function MyBorrowedBooks() {
  const { loans } = useLibrary();
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const visibleLoans = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return [...loans]
      .filter((loan) => {
        const book = books.find((item) => item.id === loan.bookId);
        const status = getLoanStatus(loan);
        const matchesFilter =
          filter === "all" ||
          (filter === "returned"
            ? status === "returned" || status === "returned-late"
            : status === filter);
        const matchesQuery =
          !needle ||
          `${book?.title ?? ""} ${book?.author ?? ""}`
            .toLowerCase()
            .includes(needle);
        return matchesFilter && matchesQuery;
      })
      .sort((a, b) => b.borrowedAt.localeCompare(a.borrowedAt));
  }, [filter, loans, query]);
  const filters = [
    { value: "all", label: "All records" },
    { value: "active", label: "On loan" },
    { value: "overdue", label: "Overdue" },
    { value: "returned", label: "Returned" },
  ];

  return (
    <div className="page-stack">
      <header className="page-title-row">
        <div>
          <span className="eyebrow">YOUR READING RECORD</span>
          <h1>Borrowing history</h1>
          <p>Every book has a story. Keep track of yours here.</p>
        </div>
        <Link className="button button--primary" to="/return">
          <Icon name="return" size={17} /> Return a book
        </Link>
      </header>

      <section className="history-panel">
        <div className="history-toolbar">
          <div className="history-tabs" role="group" aria-label="Filter records">
            {filters.map((item) => (
              <button
                aria-pressed={filter === item.value}
                className={
                  filter === item.value
                    ? "history-tab history-tab--active"
                    : "history-tab"
                }
                key={item.value}
                onClick={() => setFilter(item.value)}
                type="button"
              >
                {item.label}
                {item.value === "all" && (
                  <span className="history-tab__count">{loans.length}</span>
                )}
              </button>
            ))}
          </div>
          <label className="history-search">
            <Icon name="search" size={16} />
            <span className="visually-hidden">Search borrowing history</span>
            <input
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Find a book..."
              type="search"
              value={query}
            />
          </label>
        </div>
        {visibleLoans.length ? (
          <div className="history-list">
            {visibleLoans.map((loan) => {
              const book = books.find((item) => item.id === loan.bookId);
              if (!book) return null;
              const status = getLoanStatus(loan);
              return (
                <Link
                  className="history-row"
                  key={loan.id}
                  to={`/history/${loan.id}`}
                >
                  <span className="history-row__cover">
                    <BookCover book={book} />
                  </span>
                  <span className="history-row__book">
                    <strong>{book.title}</strong>
                    <small>{book.author}</small>
                  </span>
                  <span className="history-row__date">
                    <small>Borrowed</small>
                    <strong>{formatDate(loan.borrowedAt)}</strong>
                  </span>
                  <span className="history-row__date">
                    <small>{loan.returnedAt ? "Returned" : "Due date"}</small>
                    <strong>
                      {formatDate(loan.returnedAt ?? loan.dueAt)}
                    </strong>
                  </span>
                  <span
                    className={`status-pill status-pill--${status}`}
                    data-status={status}
                  >
                    <span />
                    {status === "active"
                      ? "On loan"
                      : status === "overdue"
                        ? "Overdue"
                        : status === "returned-late"
                          ? "Returned late"
                          : "Returned"}
                  </span>
                  <Icon className="history-row__arrow" name="chevron" size={16} />
                </Link>
              );
            })}
          </div>
        ) : loans.length === 0 ? (
          <div className="empty-state empty-state--history">
            <span className="empty-state__icon">
              <Icon name="books" size={24} />
            </span>
            <h2>Your story starts with a book.</h2>
            <p>You haven’t borrowed anything yet. Find a title that feels right.</p>
            <Link className="button button--primary" to="/books">
              Browse the collection <Icon name="arrow" size={15} />
            </Link>
          </div>
        ) : (
          <div className="empty-inline">
            <span>No records match these filters.</span>
            <button
              className="text-link"
              onClick={() => {
                setFilter("all");
                setQuery("");
              }}
              type="button"
            >
              Reset filters
            </button>
          </div>
        )}
        {loans.length > 0 && (
          <footer className="history-footer">
            <span>
              Showing {visibleLoans.length} of {loans.length} records
            </span>
            <span>
              <Icon name="check" size={14} /> Your record is up to date
            </span>
          </footer>
        )}
      </section>
    </div>
  );
}

export default MyBorrowedBooks;
