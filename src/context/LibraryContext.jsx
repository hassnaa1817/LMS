import { useCallback, useEffect, useMemo, useState } from "react";
import { api, clearSession, getSession, mapBook, mapLoan } from "../api/client";
import { LibraryContext } from "./libraryContextValue";

const BORROW_LIMIT = 2;

function toUser(profile) {
  return profile ? {
    id: profile.id, memberId: profile.id, fullName: profile.full_name,
    email: profile.email, phone: profile.phone || "", role: profile.role,
  } : null;
}

export function LibraryProvider({ children }) {
  const [user, setUser] = useState(null);
  const [books, setBooks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loans, setLoans] = useState([]);
  const [fines, setFines] = useState([]);
  const [loading, setLoading] = useState(() => Boolean(getSession()));
  const [error, setError] = useState("");

  const loadData = useCallback(async (profile) => {
    if (!profile || profile.role === "member") {
      setLoading(true);
      setError("");
      try {
        const [bookRows, categoryRows, borrowingRows, fineRows] = await Promise.all([
          api.books(), api.categories(), api.borrowings(), api.fines(),
        ]);
        const mappedBooks = bookRows.map(mapBook);
        setBooks(mappedBooks);
        setCategories(categoryRows);
        setLoans(borrowingRows.map((row) => mapLoan(row, mappedBooks)));
        setFines(fineRows);
      } catch (loadError) { setError(loadError.message); }
      finally { setLoading(false); }
    }
  }, []);

  const acceptProfile = useCallback(async (profile) => {
    const nextUser = toUser(profile);
    setUser(nextUser?.role === "member" ? nextUser : null);
    if (nextUser?.role === "member") await loadData(nextUser);
    else { setLoading(false); setError(""); }
  }, [loadData]);

  useEffect(() => {
    let active = true;
    const onAuth = (event) => {
      if (!active) return;
      const profile = event.detail;
      setUser(profile?.role === "member" ? toUser(profile) : null);
      if (profile?.role === "member") loadData(profile);
      else { setLoans([]); setFines([]); setLoading(false); setError(""); }
    };
    window.addEventListener("lms:auth", onAuth);
    const session = getSession();
    if (session) api.me().then((profile) => active && acceptProfile(profile))
      .catch((loadError) => { if (active) { clearSession(); setUser(null); setLoading(false); setError(loadError.message); } });
    return () => { active = false; window.removeEventListener("lms:auth", onAuth); };
  }, [acceptProfile, loadData]);

  const memberLoans = useMemo(() => user ? loans : [], [loans, user]);
  const activeLoans = useMemo(() => memberLoans.filter((loan) => !loan.returnedAt), [memberLoans]);

  async function signIn(email, password, remember) {
    try {
      const profile = await api.login(email, password, remember);
      if (profile.role === "member") setUser(toUser(profile));
      return { ok: true, profile, role: profile.role };
    } catch (loginError) { return { ok: false, message: loginError.message }; }
  }

  async function registerAccount(details) {
    try { return { ok: true, ...(await api.register(details)) }; }
    catch (registerError) { return { ok: false, message: registerError.message }; }
  }

  function signOut() { clearSession(); setUser(null); setLoans([]); setFines([]); }

  async function updateProfile(changes) {
    try {
      const profile = await api.updateProfile({ full_name: changes.fullName, phone: changes.phone });
      setUser(toUser(profile));
      return true;
    } catch (updateError) { setError(updateError.message); return false; }
  }

  const availableCopies = (book) => Number(book?.available ?? 0);

  async function borrowBook(book) {
    if (!user) return { ok: false, reason: "auth", message: "Sign in to borrow a book." };
    if (activeLoans.length >= BORROW_LIMIT) return { ok: false, reason: "limit", message: "You have reached your borrowing limit of 2 books. Return a book before borrowing another." };
    const copyId = book?.availableCopyIds?.[0];
    if (!copyId) return { ok: false, reason: "unavailable", message: "This title is currently unavailable. Try another book or check back soon." };
    try {
      const loan = await api.borrow(copyId);
      await loadData(user);
      return { ok: true, loan };
    } catch (borrowError) { return { ok: false, reason: "unavailable", message: borrowError.message }; }
  }

  async function returnBook(loanId) {
    const loan = activeLoans.find((entry) => entry.id === loanId);
    if (!loan) return { ok: false, message: "This borrowing record is no longer active." };
    try {
      const receipt = await api.returnBorrowing(loanId);
      await loadData(user);
      return { ok: true, receipt: {
        ...receipt, loanId, bookId: loan.bookId, dueAt: loan.dueAt,
        returnedAt: receipt.returned_at?.slice(0, 10), daysLate: receipt.days_late || 0,
      } };
    } catch (returnError) { return { ok: false, message: returnError.message }; }
  }

  const value = {
    user, books, categories, loans: memberLoans, activeLoans, fines,
    borrowLimit: BORROW_LIMIT, finePerDay: 0,
    loading, error, signIn, registerAccount, signOut, updateProfile,
    availableCopies, borrowBook, returnBook, reload: () => loadData(user),
  };
  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}
