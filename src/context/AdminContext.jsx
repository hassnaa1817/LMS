import { useMemo, useState } from "react";
import { books as catalogBooks } from "../data/books";
import { addDays, dateKey, daysBetween } from "../utils/date";
import { AdminContext } from "./adminContextValue";

const DEMO_ADMIN_EMAIL = "admin@president.ac.id";
const DEMO_ADMIN_PASSWORD = "AuroraAdmin2026";
const ADMIN_STORAGE_KEY = "northstar-library-admin";

const initialBooks = catalogBooks.map((book) => ({
  ...book,
  publisher: "President University Press",
  description: book.synopsis,
}));

const initialMembers = [
  {
    id: "PU-2024-0182",
    fullName: "Raka Pratama",
    email: "raka@president.ac.id",
    status: "Active",
    joinedAt: "2024-09-04",
    department: "Computer Science",
    phone: "+1 (415) 555-0182",
  },
  {
    id: "PU-2024-0317",
    fullName: "Alex Chen",
    email: "alex.chen@president.ac.id",
    status: "Active",
    joinedAt: "2024-10-12",
    department: "Literature",
    phone: "+1 (415) 555-0317",
  },
  {
    id: "PU-2025-0041",
    fullName: "Maya Patel",
    email: "maya.patel@president.ac.id",
    status: "Active",
    joinedAt: "2025-01-19",
    department: "Environmental Studies",
    phone: "+1 (415) 555-0041",
  },
  {
    id: "PU-2025-0228",
    fullName: "Liam O'Connor",
    email: "liam.oconnor@president.ac.id",
    status: "Active",
    joinedAt: "2025-03-08",
    department: "Psychology",
    phone: "+1 (415) 555-0228",
  },
  {
    id: "PU-2025-0388",
    fullName: "Nora Williams",
    email: "nora.williams@president.ac.id",
    status: "Active",
    joinedAt: "2025-05-26",
    department: "History",
    phone: "+1 (415) 555-0388",
  },
  {
    id: "PU-2025-0472",
    fullName: "Sofia Rivera",
    email: "sofia.rivera@president.ac.id",
    status: "Suspended",
    joinedAt: "2025-06-11",
    department: "Design",
    phone: "+1 (415) 555-0472",
  },
  {
    id: "PU-2026-0106",
    fullName: "Ethan Brooks",
    email: "ethan.brooks@president.ac.id",
    status: "Active",
    joinedAt: "2026-02-14",
    department: "Data Science",
    phone: "+1 (415) 555-0106",
  },
  {
    id: "PU-2026-0149",
    fullName: "Grace Kim",
    email: "grace.kim@president.ac.id",
    status: "Active",
    joinedAt: dateKey(addDays(new Date(), -2)),
    department: "Architecture",
    phone: "+1 (415) 555-0149",
  },
];

function makeInitialLoans() {
  const today = new Date();
  return [
    {
      id: "LN-2026-01048",
      memberId: "PU-2024-0182",
      bookId: "designing-data-intensive-applications",
      borrowedAt: dateKey(addDays(today, -19)),
      dueAt: dateKey(addDays(today, -5)),
      returnedAt: null,
    },
    {
      id: "LN-2026-01063",
      memberId: "PU-2024-0182",
      bookId: "the-creative-act",
      borrowedAt: dateKey(addDays(today, -5)),
      dueAt: dateKey(addDays(today, 9)),
      returnedAt: null,
    },
    {
      id: "LN-2026-01071",
      memberId: "PU-2024-0317",
      bookId: "a-little-life",
      borrowedAt: dateKey(addDays(today, -4)),
      dueAt: dateKey(addDays(today, 10)),
      returnedAt: null,
    },
    {
      id: "LN-2026-01072",
      memberId: "PU-2025-0041",
      bookId: "braiding-sweetgrass",
      borrowedAt: dateKey(addDays(today, -12)),
      dueAt: dateKey(addDays(today, 2)),
      returnedAt: null,
    },
    {
      id: "LN-2026-01081",
      memberId: "PU-2025-0228",
      bookId: "quiet",
      borrowedAt: dateKey(addDays(today, -10)),
      dueAt: dateKey(addDays(today, 4)),
      returnedAt: null,
    },
    {
      id: "LN-2026-01034",
      memberId: "PU-2025-0388",
      bookId: "thinking-in-systems",
      borrowedAt: dateKey(addDays(today, -35)),
      dueAt: dateKey(addDays(today, -21)),
      returnedAt: dateKey(addDays(today, -22)),
    },
    {
      id: "LN-2026-00988",
      memberId: "PU-2024-0317",
      bookId: "the-design-of-everyday-things",
      borrowedAt: dateKey(addDays(today, -57)),
      dueAt: dateKey(addDays(today, -43)),
      returnedAt: dateKey(addDays(today, -43)),
    },
    {
      id: "LN-2026-00971",
      memberId: "PU-2026-0106",
      bookId: "educated",
      borrowedAt: dateKey(addDays(today, -64)),
      dueAt: dateKey(addDays(today, -50)),
      returnedAt: dateKey(addDays(today, -47)),
    },
    {
      id: "LN-2026-00891",
      memberId: "PU-2025-0041",
      bookId: "the-midnight-library",
      borrowedAt: dateKey(addDays(today, -94)),
      dueAt: dateKey(addDays(today, -80)),
      returnedAt: dateKey(addDays(today, -80)),
    },
    {
      id: "LN-2026-01002",
      memberId: "PU-2025-0228",
      bookId: "the-fifth-season",
      borrowedAt: dateKey(addDays(today, -48)),
      dueAt: dateKey(addDays(today, -34)),
      returnedAt: dateKey(addDays(today, -32)),
    },
    {
      id: "LN-2026-00942",
      memberId: "PU-2024-0182",
      bookId: "designing-data-intensive-applications",
      borrowedAt: dateKey(addDays(today, -80)),
      dueAt: dateKey(addDays(today, -66)),
      returnedAt: dateKey(addDays(today, -64)),
    },
    {
      id: "LN-2026-00931",
      memberId: "PU-2025-0041",
      bookId: "the-creative-act",
      borrowedAt: dateKey(addDays(today, -90)),
      dueAt: dateKey(addDays(today, -76)),
      returnedAt: dateKey(addDays(today, -76)),
    },
    {
      id: "LN-2026-00868",
      memberId: "PU-2025-0228",
      bookId: "the-creative-act",
      borrowedAt: dateKey(addDays(today, -125)),
      dueAt: dateKey(addDays(today, -111)),
      returnedAt: dateKey(addDays(today, -111)),
    },
  ];
}

function getStoredAdmin() {
  for (const storage of [window.localStorage, window.sessionStorage]) {
    try {
      const user = storage.getItem(ADMIN_STORAGE_KEY);
      if (user) {
        const admin = JSON.parse(user);
        if (admin.email?.toLowerCase() === "admin@northstar.edu") {
          const migratedAdmin = { ...admin, email: DEMO_ADMIN_EMAIL };
          storage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(migratedAdmin));
          return migratedAdmin;
        }
        return admin;
      }
    } catch {
      storage.removeItem(ADMIN_STORAGE_KEY);
    }
  }
  return null;
}

function getLoanStatus(loan) {
  if (loan.returnedAt) return "Returned";
  if (loan.dueAt < dateKey(new Date())) return "Overdue";
  return "Borrowed";
}

export function AdminProvider({ children }) {
  const [admin, setAdmin] = useState(getStoredAdmin);
  const [adminPassword, setAdminPassword] = useState(DEMO_ADMIN_PASSWORD);
  const [books, setBooks] = useState(initialBooks);
  const [members, setMembers] = useState(initialMembers);
  const [loans, setLoans] = useState(makeInitialLoans);

  const enrichedLoans = useMemo(
    () =>
      loans.map((loan) => ({
        ...loan,
        member: members.find((member) => member.id === loan.memberId),
        book: books.find((book) => book.id === loan.bookId),
        status: getLoanStatus(loan),
        daysLate: loan.returnedAt
          ? daysBetween(loan.returnedAt, loan.dueAt)
          : daysBetween(dateKey(new Date()), loan.dueAt),
      })),
    [books, loans, members],
  );
  const activeLoans = useMemo(
    () => enrichedLoans.filter((loan) => loan.status !== "Returned"),
    [enrichedLoans],
  );

  function signInAdmin(email, password, remember = false) {
    if (
      email.trim().toLowerCase() !== DEMO_ADMIN_EMAIL ||
      password !== adminPassword
    ) {
      return { ok: false, message: "We couldn't verify those admin credentials." };
    }
    const safeAdmin = {
      fullName: "Jordan Lee",
      email: DEMO_ADMIN_EMAIL,
      role: "Administrator",
    };
    setAdmin(safeAdmin);
    window.localStorage.removeItem(ADMIN_STORAGE_KEY);
    window.sessionStorage.removeItem(ADMIN_STORAGE_KEY);
    (remember ? window.localStorage : window.sessionStorage).setItem(
      ADMIN_STORAGE_KEY,
      JSON.stringify(safeAdmin),
    );
    return { ok: true };
  }

  function signOutAdmin() {
    setAdmin(null);
    window.localStorage.removeItem(ADMIN_STORAGE_KEY);
    window.sessionStorage.removeItem(ADMIN_STORAGE_KEY);
  }

  function updateAdmin(changes) {
    const updatedAdmin = { ...admin, ...changes };
    setAdmin(updatedAdmin);
    for (const storage of [window.localStorage, window.sessionStorage]) {
      if (storage.getItem(ADMIN_STORAGE_KEY)) {
        storage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(updatedAdmin));
      }
    }
  }

  function changeAdminPassword(currentPassword, nextPassword) {
    if (currentPassword !== adminPassword) {
      return { ok: false, message: "The current password does not match." };
    }
    setAdminPassword(nextPassword);
    return { ok: true };
  }

  function availableCopies(bookOrId) {
    const book =
      typeof bookOrId === "string"
        ? books.find((item) => item.id === bookOrId)
        : bookOrId;
    if (!book) return 0;
    const activeCount = activeLoans.filter(
      (loan) => loan.bookId === book.id,
    ).length;
    return Math.max(0, book.stock - activeCount);
  }

  function saveBook(book) {
    const existing = books.find((item) => item.id === book.id);
    const duplicateIsbn = books.some(
      (item) =>
        item.isbn.toLowerCase() === book.isbn.toLowerCase() &&
        item.id !== book.id,
    );
    if (duplicateIsbn) {
      return { ok: false, message: "Another title already uses this ISBN." };
    }
    const activeCount = activeLoans.filter((loan) => loan.bookId === book.id).length;
    if (book.id && book.stock < activeCount) {
      return {
        ok: false,
        message: `Total quantity cannot be lower than the ${activeCount} active ${activeCount === 1 ? "loan" : "loans"}.`,
      };
    }
    if (existing) {
      setBooks((current) =>
        current.map((item) => (item.id === book.id ? { ...item, ...book } : item)),
      );
    } else {
      setBooks((current) => [{ ...book, id: `book-${Date.now()}` }, ...current]);
    }
    return { ok: true };
  }

  function deleteBook(bookId) {
    if (activeLoans.some((loan) => loan.bookId === bookId)) {
      return {
        ok: false,
        message: "This book has active borrowing records and can't be deleted yet.",
      };
    }
    setBooks((current) => current.filter((book) => book.id !== bookId));
    return { ok: true };
  }

  function saveMember(member) {
    const duplicateEmail = members.some(
      (item) =>
        item.email.toLowerCase() === member.email.toLowerCase() &&
        item.id !== member.id,
    );
    if (duplicateEmail) {
      return {
        ok: false,
        message: "Another member already uses this email address.",
      };
    }
    if (member.id) {
      setMembers((current) =>
        current.map((item) =>
          item.id === member.id ? { ...item, ...member } : item,
        ),
      );
      return { ...member };
    }
    const id = `PU-${new Date().getFullYear()}-${String(
      Math.floor(Math.random() * 9000) + 1000,
    )}`;
    const newMember = { ...member, id, joinedAt: dateKey(new Date()) };
    setMembers((current) => [newMember, ...current]);
    return newMember;
  }

  function toggleMemberStatus(memberId) {
    setMembers((current) =>
      current.map((member) =>
        member.id === memberId
          ? {
              ...member,
              status: member.status === "Active" ? "Suspended" : "Active",
            }
          : member,
      ),
    );
  }

  function deleteMember(memberId) {
    if (activeLoans.some((loan) => loan.memberId === memberId)) {
      return {
        ok: false,
        message: "This member has active loans. Return their books before deleting the account.",
      };
    }
    setMembers((current) => current.filter((member) => member.id !== memberId));
    return { ok: true };
  }

  function markReturned(loanId) {
    const loan = activeLoans.find((item) => item.id === loanId);
    if (!loan) {
      return { ok: false, message: "This borrowing record is no longer active." };
    }
    const returnedAt = dateKey(new Date());
    const daysLate = Math.max(0, daysBetween(returnedAt, loan.dueAt));
    const receipt = {
      ...loan,
      returnedAt,
      daysLate,
      fine: daysLate * 2,
      status: "Returned",
    };
    setLoans((current) =>
      current.map((item) =>
        item.id === loanId ? { ...item, returnedAt } : item,
      ),
    );
    return { ok: true, receipt };
  }

  const value = {
    admin,
    books,
    members,
    loans: enrichedLoans,
    activeLoans,
    finePerDay: 2,
    signInAdmin,
    signOutAdmin,
    updateAdmin,
    changeAdminPassword,
    availableCopies,
    saveBook,
    deleteBook,
    saveMember,
    toggleMemberStatus,
    deleteMember,
    markReturned,
  };

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}
