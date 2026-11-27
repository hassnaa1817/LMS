import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";

function MemberLayout() {
  return (
    <div className="library-shell">
      <Sidebar />
      <div className="library-main">
        <Topbar />
        <main className="content-area">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default MemberLayout;
