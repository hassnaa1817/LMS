import { useCallback, useEffect, useMemo, useState } from "react";
import { api, clearSession, getSession, mapBook, mapLoan, mapMember } from "../api/client";
import { AdminContext } from "./adminContextValue";

const staffRole = (profile) => ["admin", "librarian"].includes(profile?.role);
const toAdmin = (profile) => profile ? {
  id: profile.id, fullName: profile.full_name, email: profile.email,
  phone: profile.phone || "", role: profile.role,
} : null;

export function AdminProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [members, setMembers] = useState([]);
  const [loans, setLoans] = useState([]);
  const [fines, setFines] = useState([]);
  const [loading, setLoading] = useState(() => Boolean(getSession()));
  const [error, setError] = useState("");

  const reload = useCallback(async (profile) => {
    if (!staffRole(profile)) { setLoading(false); return; }
    setLoading(true); setError("");
    try {
      const [bookRows, categoryRows, memberRows, borrowingRows, fineRows] = await Promise.all([
        api.books(), api.categories(), api.members(), api.borrowings(), api.fines(),
      ]);
      const nextBooks = bookRows.map(mapBook);
      const nextMembers = memberRows.map(mapMember);
      setBooks(nextBooks); setCategories(categoryRows); setMembers(nextMembers);
      setLoans(borrowingRows.map((row) => mapLoan(row, nextBooks, nextMembers)));
      setFines(fineRows);
    } catch (loadError) { setError(loadError.message); }
    finally { setLoading(false); }
  }, []);

  const acceptProfile = useCallback(async (profile) => {
    setAdmin(staffRole(profile) ? toAdmin(profile) : null);
    await reload(profile);
  }, [reload]);

  useEffect(() => {
    let active = true;
    const onAuth = (event) => {
      if (!active) return;
      const profile = event.detail;
      setAdmin(staffRole(profile) ? toAdmin(profile) : null);
      if (staffRole(profile)) reload(profile);
      else { setBooks([]); setCategories([]); setMembers([]); setLoans([]); setFines([]); setLoading(false); setError(""); }
    };
    window.addEventListener("lms:auth", onAuth);
    const session = getSession();
    if (session) api.me().then((profile) => active && acceptProfile(profile))
      .catch((loadError) => { if (active) { clearSession(); setAdmin(null); setLoading(false); setError(loadError.message); } });
    return () => { active = false; window.removeEventListener("lms:auth", onAuth); };
  }, [acceptProfile, reload]);

  const activeLoans = useMemo(() => loans.filter((loan) => !loan.returnedAt), [loans]);

  async function signInAdmin(email, password, remember = false) {
    try {
      const profile = await api.login(email, password, remember);
      if (!staffRole(profile)) return { ok: false, message: "This account does not have a library staff role." };
      setAdmin(toAdmin(profile)); return { ok: true, profile };
    } catch (loginError) { return { ok: false, message: loginError.message }; }
  }

  function signOutAdmin() { clearSession(); setAdmin(null); setBooks([]); setCategories([]); setMembers([]); setLoans([]); setFines([]); }
  function adoptAuthUser(profile) { setAdmin(staffRole(profile) ? toAdmin(profile) : null); }
  async function updateAdmin(changes) {
    try { const profile = await api.updateProfile({ full_name: changes.fullName, phone: changes.phone }); setAdmin(toAdmin(profile)); return true; }
    catch (updateError) { setError(updateError.message); return false; }
  }
  function changeAdminPassword() {
    return { ok: false, message: "Password changes need to be made through the Supabase account recovery flow." };
  }

  function availableCopies(bookOrId) {
    const book = typeof bookOrId === "string" ? books.find((item) => item.id === bookOrId) : bookOrId;
    return Number(book?.available || 0);
  }
  async function saveBook(book) {
    try {
      const category = categories.find((item) => item.name === book.category);
      await api.saveBook({
        title: book.title, author: book.author, isbn: book.isbn || null,
        publisher: book.publisher || null, publication_year: Number(book.year) || null,
        description: book.description || book.synopsis || null,
        category_id: category?.id ?? book.category_id ?? null,
        cover_image_url: book.coverUrl || null, stock: Number(book.stock || 0),
        ...(book.id ? { id: book.id } : {}),
      });
      await reload(admin); return { ok: true };
    } catch (saveError) { return { ok: false, message: saveError.message }; }
  }
  async function deleteBook(id) {
    try { await api.deleteBook(id); await reload(admin); return { ok: true }; }
    catch (deleteError) { return { ok: false, message: deleteError.message }; }
  }
  async function saveCategory(category) {
    try {
      await api.saveCategory({
        ...(category.id ? { id: category.id } : {}),
        name: category.name.trim(), description: category.description?.trim() || null,
      });
      await reload(admin);
      return { ok: true };
    } catch (saveError) { return { ok: false, message: saveError.message }; }
  }
  async function deleteCategory(id) {
    try { await api.deleteCategory(id); await reload(admin); return { ok: true }; }
    catch (deleteError) { return { ok: false, message: deleteError.message }; }
  }
  async function saveMember(member) {
    if (!member.id) return { ok: false, message: "New accounts must be registered through the member sign-up flow so Supabase Auth can create their login." };
    try {
      await api.updateMember(member.id, { full_name: member.fullName, phone: member.phone });
      await reload(admin); return member;
    } catch (saveError) { return { ok: false, message: saveError.message }; }
  }
  function toggleMemberStatus() { return { ok: false, message: "Account suspension is not represented in the current database schema." }; }
  function deleteMember() { return { ok: false, message: "Member deletion must be performed through Supabase Auth so the login and profile stay consistent." }; }
  async function markReturned(id) {
    try {
      const loan = loans.find((entry) => entry.id === id);
      const receipt = await api.returnBorrowing(id); await reload(admin);
      return { ok: true, receipt: {
        ...receipt, returnedAt: receipt.returned_at?.slice(0, 10),
        daysLate: receipt.days_late || 0, dueAt: loan?.dueAt,
        book: loan?.book, member: loan?.member,
      } };
    } catch (returnError) { return { ok: false, message: returnError.message }; }
  }

  const value = {
    admin, books, categories, members, loans, fines, activeLoans, loading, error,
    finePerDay: 0, signInAdmin, signOutAdmin, adoptAuthUser, updateAdmin,
    changeAdminPassword, availableCopies, saveBook, deleteBook, saveMember,
    saveCategory, deleteCategory, toggleMemberStatus, deleteMember, markReturned,
    reload: () => reload(admin),
  };
  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}
