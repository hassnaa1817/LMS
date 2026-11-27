import { Link } from "react-router-dom";
import BookCover from "../../components/BookCover";
import Icon from "../../components/Icon";
import { books } from "../../data/books";
import { useLibrary } from "../../context/useLibrary";
import { dateKey, daysBetween, formatDate } from "../../utils/date";

function MemberDashboard() {
  const { user, loans, activeLoans, borrowLimit } = useLibrary();
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const dateLabel = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  })
    .format(new Date())
    .toUpperCase();
  const today = dateKey(new Date());
  const overdueLoans = activeLoans.filter((loan) => loan.dueAt < today);
  const returnedCount = loans.filter((loan) => loan.returnedAt).length;
  const featuredBooks = books.filter((book) => book.featured).slice(0, 3);
  const recentLoans = [...loans]
    .sort((a, b) => b.borrowedAt.localeCompare(a.borrowedAt))
    .slice(0, 3);

  return (
    <div className="page-stack">
      <section className="welcome-hero">
        <div className="welcome-hero__copy">
          <span className="eyebrow eyebrow--light">{dateLabel}</span>
          <h1>
            {greeting},
            <br />
            {user?.fullName?.split(" ")[0] ?? "reader"}.
          </h1>
          <p>
            A thoughtful read can change the shape of your day. Find the one
            that speaks to you.
          </p>
          <Link className="button button--glass" to="/books">
            Explore the collection <Icon name="arrow" size={16} />
          </Link>
        </div>
        <div aria-hidden="true" className="welcome-hero__art">
          <span className="hero-glow hero-glow--mint" />
          <span className="hero-glow hero-glow--lilac" />
          <div className="hero-book hero-book--back" />
          <div className="hero-book hero-book--front">
            <Icon name="sparkles" size={32} />
            <span>Ideas live<br />between pages.</span>
          </div>
          <span className="hero-orbit hero-orbit--one" />
          <span className="hero-orbit hero-orbit--two" />
        </div>
        <div className="welcome-hero__foot">
          <span>YOUR LIBRARY, IN RHYTHM</span>
          <span>Member since 2024</span>
        </div>
      </section>

      <section aria-label="Your library at a glance" className="stats-grid">
        <article className="stat-card">
          <span className="stat-card__icon stat-card__icon--teal">
            <Icon name="books" />
          </span>
          <div>
            <span>Currently borrowed</span>
            <strong>{activeLoans.length}</strong>
            <small>of {borrowLimit} book limit</small>
          </div>
          <div
            aria-label={`${activeLoans.length} of ${borrowLimit} books borrowed`}
            className="limit-ring"
            style={{
              "--ring-progress": `${(activeLoans.length / borrowLimit) * 100}%`,
            }}
          >
            <span>
              {activeLoans.length}/{borrowLimit}
            </span>
          </div>
        </article>
        <article className="stat-card">
          <span className="stat-card__icon stat-card__icon--lavender">
            <Icon name="check" />
          </span>
          <div>
            <span>Books returned</span>
            <strong>{returnedCount}</strong>
            <small>Thank you for returning on time</small>
          </div>
        </article>
        <article className="stat-card">
          <span className="stat-card__icon stat-card__icon--sand">
            <Icon name="clock" />
          </span>
          <div>
            <span>Overdue books</span>
            <strong className={overdueLoans.length ? "text-warning" : ""}>
              {overdueLoans.length}
            </strong>
            <small>
              {overdueLoans.length
                ? "A quick return keeps fines low"
                : "Everything is right on time"}
            </small>
          </div>
        </article>
      </section>

      <section className="content-grid content-grid--dashboard">
        <div className="content-column">
          <div className="section-heading">
            <div>
              <span className="eyebrow">YOUR READING DESK</span>
              <h2>On your shelf</h2>
            </div>
            <Link className="text-link" to="/history">
              All borrowing <Icon name="chevron" size={15} />
            </Link>
          </div>
          {activeLoans.length ? (
            <div className="shelf-list">
              {activeLoans.map((loan) => {
                const book = books.find((item) => item.id === loan.bookId);
                const isOverdue = loan.dueAt < today;
                const days = isOverdue
                  ? daysBetween(today, loan.dueAt)
                  : daysBetween(loan.dueAt, today);
                if (!book) return null;
                return (
                  <article className="shelf-item" key={loan.id}>
                    <Link
                      aria-label={`View ${book.title}`}
                      className="shelf-item__cover"
                      to={`/books/${book.id}`}
                    >
                      <BookCover book={book} />
                    </Link>
                    <div className="shelf-item__details">
                      <Link className="shelf-item__title" to={`/books/${book.id}`}>
                        {book.title}
                      </Link>
                      <span>{book.author}</span>
                      <div className="due-line">
                        <Icon name="calendar" size={14} />
                        <span>Due {formatDate(loan.dueAt)}</span>
                      </div>
                    </div>
                    <span
                      className={`status-pill ${
                        isOverdue ? "status-pill--overdue" : "status-pill--due"
                      }`}
                    >
                      {isOverdue ? `${days} days overdue` : `${days} days left`}
                    </span>
                    <Link
                      aria-label={`Return ${book.title}`}
                      className="shelf-item__return icon-button"
                      to={`/return?loan=${loan.id}`}
                    >
                      <Icon name="return" size={17} />
                    </Link>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="empty-panel">
              <Icon name="books" size={22} />
              <strong>Your shelf is waiting.</strong>
              <span>Borrow a book to see it here.</span>
              <Link className="button button--secondary" to="/books">
                Browse books
              </Link>
            </div>
          )}

          <div className="section-heading section-heading--spaced">
            <div>
              <span className="eyebrow">A GOOD PLACE TO START</span>
              <h2>Picked for curious minds</h2>
            </div>
            <Link className="text-link" to="/books">
              View all <Icon name="chevron" size={15} />
            </Link>
          </div>
          <div className="featured-grid">
            {featuredBooks.map((book) => (
              <Link
                className="featured-book"
                key={book.id}
                to={`/books/${book.id}`}
              >
                <BookCover book={book} />
                <span className="featured-book__meta">
                  <strong>{book.title}</strong>
                  <small>{book.author}</small>
                </span>
                <Icon className="featured-book__arrow" name="arrow" size={16} />
              </Link>
            ))}
          </div>
        </div>

        <aside className="activity-panel">
          <div className="section-heading">
            <div>
              <span className="eyebrow">A LITTLE HISTORY</span>
              <h2>Recent activity</h2>
            </div>
          </div>
          {recentLoans.length ? (
            <div className="activity-list">
              {recentLoans.map((loan) => {
                const book = books.find((item) => item.id === loan.bookId);
                if (!book) return null;
                return (
                  <Link
                    className="activity-item"
                    key={loan.id}
                    to={`/history/${loan.id}`}
                  >
                    <span
                      className={`activity-item__marker ${
                        loan.returnedAt ? "activity-item__marker--returned" : ""
                      }`}
                    >
                      <Icon
                        name={loan.returnedAt ? "check" : "books"}
                        size={14}
                      />
                    </span>
                    <span className="activity-item__copy">
                      <strong>{loan.returnedAt ? "Returned" : "Borrowed"}</strong>
                      <span>{book.title}</span>
                      <small>{formatDate(loan.returnedAt ?? loan.borrowedAt)}</small>
                    </span>
                    <Icon name="chevron" size={15} />
                  </Link>
                );
              })}
            </div>
          ) : (
            <p className="muted-copy">Your recent borrowing activity will appear here.</p>
          )}
          <Link className="activity-panel__all" to="/history">
            See borrowing history <Icon name="arrow" size={15} />
          </Link>
          <div className="quiet-note">
            <span className="quiet-note__sparkle">
              <Icon name="sparkles" size={17} />
            </span>
            <p>
              <strong>A small reminder</strong>
              Return books by their due date to keep your reading journey
              moving.
            </p>
          </div>
        </aside>
      </section>
    </div>
  );
}

export default MemberDashboard;
