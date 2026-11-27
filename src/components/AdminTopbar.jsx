import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AdminAvatar } from "./admin/AdminUI";
import { useAdmin } from "../context/useAdmin";
import { dateKey } from "../utils/date";
import Icon from "./Icon";

const pageNames = [
  ["/admin", "Dashboard"],
  ["/admin/books", "Book management"],
  ["/admin/members", "Member management"],
  ["/admin/borrowing", "Borrowing management"],
  ["/admin/returns", "Return management"],
  ["/admin/reports", "Reports"],
  ["/admin/notifications", "Notifications"],
  ["/admin/profile", "Profile & settings"],
];

function AdminTopbar() {
  const { admin, activeLoans, books } = useAdmin();
  const [query, setQuery] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const searchInput = useRef(null);
  const title =
    pageNames.find(
      ([path]) =>
        path === location.pathname ||
        (path !== "/admin" && location.pathname.startsWith(path)),
    )?.[1] ?? "Library operations";
  const overdue = activeLoans.filter((loan) => loan.status === "Overdue");
  const lowStock = books.filter(
    (book) =>
      book.stock > 0 &&
      book.stock -
        activeLoans.filter((loan) => loan.bookId === book.id).length <=
        1,
  );

  useEffect(() => {
    function handleShortcut(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInput.current?.focus();
      }
    }
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  function search(event) {
    event.preventDefault();
    const destination = location.pathname.startsWith("/admin/members")
      ? "/admin/members"
      : location.pathname.startsWith("/admin/borrowing") ||
          location.pathname.startsWith("/admin/returns")
        ? "/admin/borrowing"
        : "/admin/books";
    navigate(`${destination}?search=${encodeURIComponent(query.trim())}`);
  }

  return (
    <header className="admin-topbar">
      <div className="admin-topbar__heading">
        <span className="admin-topbar__breadcrumb">Library operations</span>
        <h1>{title}</h1>
      </div>
      <form className="admin-topbar__search" onSubmit={search} role="search">
        <Icon name="search" size={17} />
        <input
          aria-label="Search library records"
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search the library..."
          ref={searchInput}
          value={query}
        />
        <kbd>⌘ K</kbd>
      </form>
      <div className="admin-topbar__actions">
        <div className="admin-popover-anchor">
          <button
            aria-expanded={notificationsOpen}
            aria-label="Notifications"
            className="admin-icon-button"
            onClick={() => {
              setNotificationsOpen((open) => !open);
              setProfileOpen(false);
            }}
            type="button"
          >
            <Icon name="bell" size={18} />
            {overdue.length + lowStock.length > 0 && (
              <span className="admin-notification-dot" />
            )}
          </button>
          {notificationsOpen && (
            <div className="admin-popover admin-notification-popover">
              <div className="admin-popover__heading">
                <strong>Notifications</strong>
                <span>{overdue.length + lowStock.length} to review</span>
              </div>
              {overdue.length > 0 && (
                <Link
                  className="admin-popover__item"
                  onClick={() => setNotificationsOpen(false)}
                  to="/admin/returns"
                >
                  <span className="admin-popover__icon admin-popover__icon--warning">
                    <Icon name="warning" size={16} />
                  </span>
                  <span>
                    <strong>
                      {overdue.length} overdue{" "}
                      {overdue.length === 1 ? "book" : "books"}
                    </strong>
                    <small>Review return records and fines</small>
                  </span>
                </Link>
              )}
              {lowStock.length > 0 && (
                <Link
                  className="admin-popover__item"
                  onClick={() => setNotificationsOpen(false)}
                  to="/admin/books?availability=low"
                >
                  <span className="admin-popover__icon">
                    <Icon name="books" size={16} />
                  </span>
                  <span>
                    <strong>{lowStock.length} low availability</strong>
                    <small>Some titles have one copy or fewer</small>
                  </span>
                </Link>
              )}
              {!overdue.length && !lowStock.length && (
                <p className="admin-popover__empty">You’re all caught up.</p>
              )}
              <Link
                className="admin-popover__footer"
                onClick={() => setNotificationsOpen(false)}
                to="/admin/notifications"
              >
                View notification center <Icon name="arrow" size={13} />
              </Link>
            </div>
          )}
        </div>
        <span className="admin-topbar__divider" />
        <div className="admin-popover-anchor">
          <button
            aria-expanded={profileOpen}
            aria-label="Open admin profile menu"
            className="admin-profile-trigger"
            onClick={() => {
              setProfileOpen((open) => !open);
              setNotificationsOpen(false);
            }}
            type="button"
          >
            <AdminAvatar image={admin?.avatarUrl} name={admin?.fullName ?? "Jordan Lee"} />
            <span className="admin-profile-trigger__text">
              <strong>{admin?.fullName ?? "Jordan Lee"}</strong>
              <small>Administrator</small>
            </span>
            <Icon name="down" size={14} />
          </button>
          {profileOpen && (
            <div className="admin-popover admin-profile-popover">
              <Link to="/admin/profile" onClick={() => setProfileOpen(false)}>
                <Icon name="user" size={15} /> Profile & settings
              </Link>
              <span className="admin-profile-popover__date">
                <Icon name="calendar" size={14} /> {dateKey(new Date())}
              </span>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default AdminTopbar;
