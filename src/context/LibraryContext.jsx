import { useMemo, useState } from "react";
import { LibraryContext } from "./libraryContextValue";
import { addDays, dateKey, daysBetween } from "../utils/date";

const DEMO_EMAIL = "raka@president.ac.id";
const RESERVED_ADMIN_EMAIL = "admin@president.ac.id";
const BORROW_LIMIT = 2;
const FINE_PER_DAY = 2;

const demoAccount = {
  fullName: "Raka Pratama",
  email: DEMO_EMAIL,
  password: "Library2026",
  memberId: "PU-2024-0182",
};

function getStoredUser() {
  for (const storage of [window.localStorage, window.sessionStorage]) {
    try {
      const savedUser = storage.getItem("northstar-library-user");
      if (savedUser) {
        const user = JSON.parse(savedUser);
        if (user.email?.toLowerCase() === "raka@northstar.edu") {
          const migratedUser = {
            ...user,
            email: DEMO_EMAIL,
            memberId: "PU-2024-0182",
          };
          storage.setItem("northstar-library-user", JSON.stringify(migratedUser));
          return migratedUser;
        }
        return user;
      }
    } catch {
      storage.removeItem("northstar-library-user");
    }
  }
  return null;
}

function makeInitialLoans() {
  const today = new Date();
  const lateDue = dateKey(addDays(today, -5));
  const activeDue = dateKey(addDays(today, 9));
  const returnedDue = dateKey(addDays(today, -28));
  const unavailableDue = dateKey(addDays(today, 10));

  return [
    {
      id: "loan-clean-code",
      bookId: "designing-data-intensive-applications",
      memberEmail: DEMO_EMAIL,
      borrowedAt: dateKey(addDays(today, -19)),
      dueAt: lateDue,
      returnedAt: null,
    },
    {
      id: "loan-creative-act",
      bookId: "the-creative-act",
      memberEmail: DEMO_EMAIL,
      borrowedAt: dateKey(addDays(today, -5)),
      dueAt: activeDue,
      returnedAt: null,
    },
    {
      id: "loan-educated",
      bookId: "educated",
      memberEmail: DEMO_EMAIL,
      borrowedAt: dateKey(addDays(today, -42)),
      dueAt: returnedDue,
      returnedAt: dateKey(addDays(today, -29)),
    },
    {
      id: "loan-a-little-life",
      bookId: "a-little-life",
      memberEmail: "alex.chen@president.ac.id",
      borrowedAt: dateKey(addDays(today, -4)),
      dueAt: unavailableDue,
      returnedAt: null,
    },
  ];
}

export function LibraryProvider({ children }) {
  const [accounts, setAccounts] = useState([demoAccount]);
  const [user, setUser] = useState(getStoredUser);
  const [loans, setLoans] = useState(makeInitialLoans);

  const memberLoans = useMemo(
    () => loans.filter((loan) => loan.memberEmail === user?.email),
    [loans, user?.email],
  );
  const activeLoans = useMemo(
    () => memberLoans.filter((loan) => !loan.returnedAt),
    [memberLoans],
  );

  function signIn(email, password, remember) {
    const account = accounts.find(
      (item) =>
        item.email.toLowerCase() === email.trim().toLowerCase() &&
        item.password === password,
    );

    if (!account) {
      return { ok: false, message: "We couldn't find an account with those details." };
    }

    const safeUser = {
      fullName: account.fullName,
      email: account.email,
      memberId: account.memberId,
    };
    setUser(safeUser);
    window.localStorage.removeItem("northstar-library-user");
    window.sessionStorage.removeItem("northstar-library-user");
    (remember ? window.localStorage : window.sessionStorage).setItem(
      "northstar-library-user",
      JSON.stringify(safeUser),
    );
    return { ok: true };
  }

  function registerAccount({ fullName, email, password }) {
    const normalizedEmail = email.trim().toLowerCase();
    if (normalizedEmail === RESERVED_ADMIN_EMAIL) {
      return {
        ok: false,
        message: "That email address is reserved for administrator accounts.",
      };
    }

    if (accounts.some((item) => item.email.toLowerCase() === normalizedEmail)) {
      return { ok: false, message: "An account with this email already exists." };
    }

    setAccounts((current) => [
      ...current,
      {
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        memberId: `PU-${new Date().getFullYear()}-${String(
          Math.floor(Math.random() * 9000) + 1000,
        )}`,
      },
    ]);
    return { ok: true };
  }

  function signOut() {
    setUser(null);
    window.localStorage.removeItem("northstar-library-user");
    window.sessionStorage.removeItem("northstar-library-user");
  }

  function updateProfile(changes) {
    const duplicateEmail = accounts.some(
      (account) =>
        account.email.toLowerCase() === changes.email?.toLowerCase() &&
        account.email !== user.email,
    );
    if (duplicateEmail) return false;

    const updatedUser = { ...user, ...changes };
    setUser(updatedUser);
    if (changes.email && changes.email !== user.email) {
      setLoans((current) =>
        current.map((loan) =>
          loan.memberEmail === user.email
            ? { ...loan, memberEmail: changes.email }
            : loan,
        ),
      );
    }
    setAccounts((current) =>
      current.map((account) =>
        account.email === user.email
          ? {
              ...account,
              ...changes,
              email: changes.email ?? account.email,
            }
          : account,
      ),
    );
    for (const storage of [window.localStorage, window.sessionStorage]) {
      if (storage.getItem("northstar-library-user")) {
        storage.setItem("northstar-library-user", JSON.stringify(updatedUser));
      }
    }
    return true;
  }

  function availableCopies(book) {
    const activeForBook = loans.filter(
      (loan) => loan.bookId === book.id && !loan.returnedAt,
    ).length;
    return Math.max(0, book.stock - activeForBook);
  }

  function borrowBook(book) {
    if (!user) return { ok: false, reason: "Sign in to borrow a book." };
    if (activeLoans.length >= BORROW_LIMIT) {
      return {
        ok: false,
        reason: "limit",
        message:
          "You have reached your borrowing limit of 2 books. Return a book before borrowing another.",
      };
    }
    if (availableCopies(book) < 1) {
      return {
        ok: false,
        reason: "unavailable",
        message: "This title is currently unavailable. Try another book or check back soon.",
      };
    }

    const borrowedAt = dateKey(new Date());
    const dueAt = dateKey(addDays(new Date(), 14));
    const loan = {
      id: `loan-${Date.now()}`,
      bookId: book.id,
      memberEmail: user.email,
      borrowedAt,
      dueAt,
      returnedAt: null,
    };
    setLoans((current) => [loan, ...current]);
    return { ok: true, loan };
  }

  function returnBook(loanId) {
    const loan = activeLoans.find((item) => item.id === loanId);
    if (!loan) {
      return { ok: false, message: "This borrowing record is no longer active." };
    }
    const returnedAt = dateKey(new Date());
    const daysLate = daysBetween(returnedAt, loan.dueAt);
    const receipt = {
      loanId,
      bookId: loan.bookId,
      returnedAt,
      dueAt: loan.dueAt,
      daysLate,
      fine: daysLate * FINE_PER_DAY,
    };
    setLoans((current) =>
      current.map((item) =>
        item.id === loanId ? { ...item, returnedAt } : item,
      ),
    );
    return { ok: true, receipt };
  }

  const value = {
    user,
    loans: memberLoans,
    activeLoans,
    borrowLimit: BORROW_LIMIT,
    finePerDay: FINE_PER_DAY,
    signIn,
    registerAccount,
    signOut,
    updateProfile,
    availableCopies,
    borrowBook,
    returnBook,
  };

  return (
    <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>
  );
}
