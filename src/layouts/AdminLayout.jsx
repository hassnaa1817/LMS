import { Outlet } from "react-router-dom";
import AdminSidebar from "../components/AdminSidebar";
import AdminTopbar from "../components/AdminTopbar";
import { useAdmin } from "../context/useAdmin";
import "../admin.css";

function AdminLayout() {
  const { loading, error } = useAdmin();
  return (
    <div className="admin-shell">
      <AdminSidebar />
      <div className="admin-main">
        <AdminTopbar />
        <main className="admin-content">
          {loading && <p role="status">Loading administration data…</p>}
          {error && <div className="admin-flash admin-flash--warning" role="alert">{error}</div>}
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
