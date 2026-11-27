import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AdminPageIntro } from "../../components/admin/AdminUI";
import Icon from "../../components/Icon";
import { useAdmin } from "../../context/useAdmin";
import { dateKey, formatDate } from "../../utils/date";

function AdminNotifications() {
  const { activeLoans, loans, books, members, availableCopies } = useAdmin();
  const [filter, setFilter] = useState("All updates");
  const today = dateKey(new Date());
  const events = useMemo(() => {
    const overdue = activeLoans
      .filter((loan) => loan.status === "Overdue")
      .map((loan) => ({
        id: `overdue-${loan.id}`,
        kind: "Overdue",
        title: "Overdue book detected",
        detail: `${loan.book?.title ?? "A book"} is with ${loan.member?.fullName ?? "a member"}.`,
        date: loan.dueAt,
        icon: "warning",
        href: `/admin/returns?loan=${loan.id}`,
      }));
    const borrowed = loans
      .filter((loan) => !loan.returnedAt)
      .slice(0, 3)
      .map((loan) => ({
        id: `borrowed-${loan.id}`,
        kind: "Borrowing",
        title: "New borrowing transaction",
        detail: `${loan.member?.fullName ?? "A member"} borrowed ${loan.book?.title ?? "a title"}.`,
        date: loan.borrowedAt,
        icon: "books",
        href: `/admin/borrowing/${loan.id}`,
      }));
    const returned = loans
      .filter((loan) => loan.returnedAt)
      .slice(0, 2)
      .map((loan) => ({
        id: `returned-${loan.id}`,
        kind: "Return",
        title: "Book returned to collection",
        detail: `${loan.book?.title ?? "A title"} was returned by ${loan.member?.fullName ?? "a member"}.`,
        date: loan.returnedAt,
        icon: "return",
        href: `/admin/borrowing/${loan.id}`,
      }));
    const lowStock = books
      .filter((book) => availableCopies(book) <= 1)
      .map((book) => ({
        id: `stock-${book.id}`,
        kind: "Availability",
        title: "Low book availability",
        detail: `${book.title} has ${availableCopies(book)} ${availableCopies(book) === 1 ? "copy" : "copies"} available.`,
        date: today,
        icon: "bookmark",
        href: `/admin/books/${book.id}`,
      }));
    const latestMember = [...members].sort((a, b) => b.joinedAt.localeCompare(a.joinedAt))[0];
    const registration = latestMember
      ? [{
          id: `member-${latestMember.id}`,
          kind: "Member",
          title: "New member registration",
          detail: `${latestMember.fullName} joined ${latestMember.department}.`,
          date: latestMember.joinedAt,
          icon: "users",
          href: `/admin/members/${latestMember.id}`,
        }]
      : [];
    return [...overdue, ...borrowed, ...returned, ...lowStock, ...registration]
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [activeLoans, availableCopies, books, loans, members, today]);
  const visibleEvents = events.filter((event) => filter === "All updates" || event.kind === filter);
  const counts = {
    "All updates": events.length,
    Overdue: events.filter((event) => event.kind === "Overdue").length,
    Borrowing: events.filter((event) => event.kind === "Borrowing").length,
    Return: events.filter((event) => event.kind === "Return").length,
    Availability: events.filter((event) => event.kind === "Availability").length,
    Member: events.filter((event) => event.kind === "Member").length,
  };

  return (
    <div className="admin-page-stack">
      <AdminPageIntro
        description="Keep up with the changes and reminders that need your attention."
        eyebrow="LIBRARY PULSE"
        title="Notifications"
      />
      <div className="admin-notification-summary"><span><Icon name="bell" size={17} /> {events.length} updates in your library</span><span>{counts.Overdue} require attention</span></div>
      <section className="admin-panel admin-notifications-panel">
        <div className="admin-notification-filters" role="group" aria-label="Filter notifications">
          {Object.entries(counts).map(([label, count]) => (
            <button
              aria-pressed={filter === label}
              className={filter === label ? "admin-record-tab admin-record-tab--active" : "admin-record-tab"}
              key={label}
              onClick={() => setFilter(label)}
              type="button"
            >
              {label}<span>{count}</span>
            </button>
          ))}
        </div>
        <div className="admin-notification-list">
          {visibleEvents.map((event) => (
            <Link className={`admin-notification-item${event.kind === "Overdue" ? " admin-notification-item--urgent" : ""}`} key={event.id} to={event.href}>
              <span className={`admin-notification-item__icon admin-notification-item__icon--${event.kind.toLowerCase()}`}><Icon name={event.icon} size={18} /></span>
              <span className="admin-notification-item__body"><strong>{event.title}</strong><span>{event.detail}</span><small>{formatDate(event.date)}</small></span>
              <span className="admin-notification-item__kind">{event.kind}</span>
              <Icon name="chevron" size={16} />
            </Link>
          ))}
          {!visibleEvents.length && (
            <div className="admin-empty"><span className="admin-empty__icon"><Icon name="check" size={20} /></span><strong>Nothing to review</strong><span>No notifications in this category right now.</span></div>
          )}
        </div>
      </section>
    </div>
  );
}

export default AdminNotifications;
