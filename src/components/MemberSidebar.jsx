import { NavLink } from "react-router-dom";

const links = [
  { to: "/member", label: "Beranda", end: true },
  { to: "/member/books", label: "Katalog" },
  { to: "/member/borrowed-books", label: "Pinjaman" },
  { to: "/member/study-rooms", label: "Ruang belajar" },
  { to: "/member/payments", label: "Pembayaran" },
];

function MemberSidebar() {
  return (
    <aside className="app-sidebar">
      <NavLink className="app-brand" to="/member">
        <span className="brand-mark">P</span>
        Pustaka
      </NavLink>
      <nav className="app-nav" aria-label="Navigasi anggota">
        {links.map(({ to, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `app-nav-link${isActive ? " active" : ""}`
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-account">
        <NavLink className="account-name" to="/member/profile">
          Raka Pratama
        </NavLink>
        <span>Anggota</span>
        <NavLink to="/login">Keluar</NavLink>
      </div>
    </aside>
  );
}

export default MemberSidebar;
