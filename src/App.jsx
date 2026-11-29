import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { AdminProvider } from "./context/AdminContext";
import { LibraryProvider } from "./context/LibraryContext";
import { useAdmin } from "./context/useAdmin";
import { useLibrary } from "./context/useLibrary";
import AdminLayout from "./layouts/AdminLayout";
import MemberLayout from "./layouts/MemberLayout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AdminDashboard from "./pages/admin/AdminDashboard";
import ManageBooks from "./pages/admin/ManageBooks";
import ManageCategories from "./pages/admin/ManageCategories";
import AdminBookDetails from "./pages/admin/AdminBookDetails";
import ManageMembers from "./pages/admin/ManageMembers";
import AdminMemberDetails from "./pages/admin/AdminMemberDetails";
import ManageBorrowing from "./pages/admin/ManageBorrowing";
import AdminBorrowingDetails from "./pages/admin/AdminBorrowingDetails";
import ManageReturns from "./pages/admin/ManageReturns";
import Reports from "./pages/admin/Reports";
import AdminNotifications from "./pages/admin/AdminNotifications";
import AdminProfile from "./pages/admin/AdminProfile";
import MemberDashboard from "./pages/member/MemberDashboard";
import BrowseBooks from "./pages/member/BrowseBooks";
import BookDetails from "./pages/member/BookDetails";
import MyBorrowedBooks from "./pages/member/MyBorrowedBooks";
import LoanDetails from "./pages/member/LoanDetails";
import ReturnBook from "./pages/member/ReturnBook";
import MyProfile from "./pages/member/MyProfile";
import "./App.css";
import "./admin.css";

function RequireMember() {
  const { user, loading } = useLibrary();
  const { admin } = useAdmin();
  const location = useLocation();

  if (loading && !user && !admin) return <p role="status">Checking your session…</p>;

  if (admin) {
    return <Navigate replace to="/admin" />;
  }
  if (!user) {
    return <Navigate replace state={{ from: location.pathname }} to="/login" />;
  }
  return <Outlet />;
}

function RequireAdmin() {
  const { admin } = useAdmin();
  const { user } = useLibrary();
  const location = useLocation();
  const { loading } = useLibrary();

  if (loading && !admin && !user) return <p role="status">Checking your session…</p>;

  if (!admin && user) {
    return <Navigate replace to="/dashboard" />;
  }
  if (!admin) {
    return <Navigate replace state={{ from: location.pathname }} to="/login" />;
  }
  return <Outlet />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route element={<Login />} path="/login" />
      <Route element={<Register />} path="/register" />
      <Route element={<Navigate replace to="/login" />} path="/admin/login" />
      <Route element={<Navigate replace to="/admin" />} path="/admin/dashboard" />
      <Route element={<Navigate replace to="/dashboard" />} path="/member/dashboard" />
      <Route element={<RequireAdmin />} path="/admin">
        <Route element={<AdminLayout />}>
          <Route element={<AdminDashboard />} index />
          <Route element={<ManageBooks />} path="books" />
          <Route element={<ManageCategories />} path="categories" />
          <Route element={<AdminBookDetails />} path="books/:bookId" />
          <Route element={<ManageMembers />} path="members" />
          <Route element={<AdminMemberDetails />} path="members/:memberId" />
          <Route element={<ManageBorrowing />} path="borrowing" />
          <Route element={<AdminBorrowingDetails />} path="borrowing/:loanId" />
          <Route element={<ManageReturns />} path="returns" />
          <Route element={<Reports />} path="reports" />
          <Route element={<AdminNotifications />} path="notifications" />
          <Route element={<AdminProfile />} path="profile" />
        </Route>
      </Route>
      <Route element={<RequireMember />} path="/">
        <Route element={<MemberLayout />}>
          <Route element={<Navigate replace to="/dashboard" />} index />
          <Route element={<MemberDashboard />} path="dashboard" />
          <Route element={<BrowseBooks />} path="books" />
          <Route element={<BookDetails />} path="books/:bookId" />
          <Route element={<MyBorrowedBooks />} path="history" />
          <Route element={<LoanDetails />} path="history/:loanId" />
          <Route element={<ReturnBook />} path="return" />
          <Route element={<MyProfile />} path="profile" />
        </Route>
      </Route>
      <Route element={<Navigate replace to="/login" />} path="*" />
    </Routes>
  );
}

function App() {
  return (
    <AdminProvider>
      <LibraryProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </LibraryProvider>
    </AdminProvider>
  );
}

export default App;
