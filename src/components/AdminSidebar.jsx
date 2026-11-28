import { Link, NavLink, useNavigate } from "react-router-dom";
import { AdminAvatar } from "./admin/AdminUI";
import { useAdmin } from "../context/useAdmin";
import { useLibrary } from "../context/useLibrary";
import Icon from "./Icon";

const navigation = [
  { to: "/admin", label: "Dashboard", icon: "dashboard", end: true },
  { to: "/admin/books", label: "Book management", icon: "books" },
  { to: "/admin/categories", label: "Categories", icon: "filter" },
  { to: "/admin/members", label: "Member management", icon: "users" },
  { to: "/admin/borrowing", label: "Borrowing management", icon: "history" },
  { to: "/admin/returns", label: "Return management", icon: "return" },
  { to: "/admin/reports", label: "Reports", icon: "chart" },
];

function AdminSidebar() {
  const { admin, signOutAdmin } = useAdmin();
  const { signOut: signOutMember } = useLibrary();
  const navigate = useNavigate();

  function handleSignOut() {
    signOutAdmin();
    signOutMember();
    navigate("/login", { replace: true });
  }

  return (
    <aside className="admin-sidebar">
      <Link aria-label="President University admin home" className="admin-brand" to="/admin">
        <span className="admin-brand__mark">
          <Icon name="books" size={20} />
        </span>
        <span>
          <strong>President</strong>
          <small>UNIVERSITY LIBRARY</small>
        </span>
      </Link>
      <span className="admin-sidebar__label">LIBRARY OPERATIONS</span>
      <nav aria-label="Admin navigation" className="admin-sidebar__nav">
        {navigation.map((item) => (
          <NavLink
            className={({ isActive }) =>
              `admin-sidebar__link${isActive ? " admin-sidebar__link--active" : ""}`
            }
            end={item.end}
            key={item.to}
            to={item.to}
          >
            <Icon name={item.icon} size={18} />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="admin-sidebar__support">
        <span className="admin-sidebar__support-icon">
          <Icon name="sparkles" size={17} />
        </span>
        <strong>Here for the community</strong>
        <span>Keep the shelves welcoming for every curious mind.</span>
      </div>
      <div className="admin-sidebar__account">
        <AdminAvatar
          className="admin-avatar--sidebar"
          image={admin?.avatarUrl}
          name={admin?.fullName ?? "Library staff"}
        />
        <span className="admin-sidebar__identity">
          <strong>{admin?.fullName ?? "Library staff"}</strong>
          <small>{admin?.role ?? "Staff"}</small>
        </span>
        <button
          aria-label="Log out"
          className="admin-sidebar__logout"
          onClick={handleSignOut}
          title="Log out"
          type="button"
        >
          <Icon name="logout" size={17} />
        </button>
      </div>
    </aside>
  );
}

export default AdminSidebar;
