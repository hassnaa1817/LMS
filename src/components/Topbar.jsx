import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useLibrary } from "../context/useLibrary";
import { useAdmin } from "../context/useAdmin";
import Icon from "./Icon";
import { dateKey } from "../utils/date";

function Topbar() {
  const { user, activeLoans, signOut } = useLibrary();
  const { signOutAdmin } = useAdmin();
  const [query, setQuery] = useState("");
  const [notificationOpen, setNotificationOpen] = useState(false);
  const navigate = useNavigate();
  const searchInput = useRef(null);
  const overdueCount = activeLoans.filter(
    (loan) => loan.dueAt < dateKey(new Date()),
  ).length;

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

  function searchBooks(event) {
    event.preventDefault();
    navigate(`/books?search=${encodeURIComponent(query.trim())}`);
  }

  function handleSignOut() {
    signOut();
    signOutAdmin();
    navigate("/login", { replace: true });
  }

  return (
    <header className="topbar">
      <form className="topbar__search" onSubmit={searchBooks} role="search">
        <Icon name="search" size={18} />
        <input
          aria-label="Search books"
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search titles, authors, topics..."
          ref={searchInput}
          value={query}
        />
        <kbd>⌘ K</kbd>
      </form>
      <div className="topbar__actions">
        <div className="notification-wrap">
          <button
            aria-expanded={notificationOpen}
            aria-label="Notifications"
            className="icon-button notification-button"
            onClick={() => setNotificationOpen((open) => !open)}
            type="button"
          >
            <Icon name="bell" size={19} />
            {overdueCount > 0 && <span className="notification-dot" />}
          </button>
          {notificationOpen && (
            <div className="notification-popover">
              <strong>Notifications</strong>
              {overdueCount > 0 ? (
                <Link
                  onClick={() => setNotificationOpen(false)}
                  to="/return"
                >
                  <span className="notification-popover__icon">
                    <Icon name="clock" size={16} />
                  </span>
                  <span>
                    <b>{overdueCount} overdue book</b>
                    <small>Return it to avoid additional fines.</small>
                  </span>
                </Link>
              ) : (
                <p>You’re all caught up. No new notifications.</p>
              )}
            </div>
          )}
        </div>
        <span className="topbar__divider" />
        <Link aria-label="Open profile" className="topbar__profile" to="/profile">
          <span className="avatar avatar--small">
            {user?.fullName?.charAt(0) ?? "M"}
          </span>
          <span className="topbar__user">
            <strong>{user?.fullName ?? "Library member"}</strong>
            <small>Student member</small>
          </span>
          <Icon className="topbar__chevron" name="down" size={15} />
        </Link>
        <button
          aria-label="Log out"
          className="icon-button logout-button"
          onClick={handleSignOut}
          title="Log out"
          type="button"
        >
          <Icon name="logout" size={18} />
        </button>
      </div>
    </header>
  );
}

export default Topbar;
