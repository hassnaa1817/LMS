import { Link, NavLink } from "react-router-dom";
import { useLibrary } from "../context/useLibrary";
import Icon from "./Icon";
import { dateKey } from "../utils/date";

const navigation = [
  { to: "/dashboard", label: "Dashboard", icon: "dashboard", end: true },
  { to: "/books", label: "Browse books", icon: "books" },
  { to: "/history", label: "Borrowing history", icon: "history" },
  { to: "/return", label: "Return a book", icon: "return" },
];

function Sidebar() {
  const { activeLoans } = useLibrary();
  const overdueCount = activeLoans.filter(
    (loan) => loan.dueAt < dateKey(new Date()),
  ).length;

  return (
    <aside className="sidebar">
      <Link aria-label="President University Library home" className="brand" to="/dashboard">
        <span className="brand__mark">
          <Icon name="books" size={20} />
        </span>
        <span className="brand__text">
          <strong>President</strong>
          <small>UNIVERSITY LIBRARY</small>
        </span>
      </Link>
      <div className="sidebar__section-label">LIBRARY</div>
      <nav aria-label="Main navigation" className="sidebar__nav">
        {navigation.map((item) => (
          <NavLink
            className={({ isActive }) =>
              `sidebar__link${isActive ? " sidebar__link--active" : ""}`
            }
            end={item.end}
            key={item.to}
            to={item.to}
          >
            <Icon name={item.icon} size={19} />
            <span>{item.label}</span>
            {item.label === "Return a book" && overdueCount > 0 && (
              <span className="sidebar__link-hint">{overdueCount}</span>
            )}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar__support">
        <div className="support-orb">
          <Icon name="sparkles" size={20} />
        </div>
        <strong>Need a hand?</strong>
        <span>Our library team is happy to help.</span>
        <a href="mailto:library@president.ac.id">Contact the library</a>
      </div>
      <div className="sidebar__footer">
        <span className="sidebar__footer-dot" />
        <span>President University</span>
        <span className="sidebar__version">v1.0</span>
      </div>
    </aside>
  );
}

export default Sidebar;
