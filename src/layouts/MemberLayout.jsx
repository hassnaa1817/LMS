import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import { useLibrary } from "../context/useLibrary";

function MemberLayout() {
  const { loading, error } = useLibrary();
  return (
    <div className="library-shell">
      <Sidebar />
      <div className="library-main">
        <Topbar />
        <main className="content-area">
          {loading && <p role="status">Loading your library data…</p>}
          {error && <div className="form-alert form-alert--error" role="alert">{error}</div>}
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default MemberLayout;
