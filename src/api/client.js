<<<<<<< HEAD
// In local development, route /api through Vite's proxy. This avoids browser
// CORS and localhost IPv4/IPv6 differences. Deployments can set VITE_API_URL.
=======
// Use same-origin /api paths in development; Vite proxies them to Express.
// A separately hosted frontend can set VITE_API_URL to its API origin.
>>>>>>> main
const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/$/, "");
const SESSION_KEY = "lms-auth-session";

export function getSession() {
  for (const storage of [window.localStorage, window.sessionStorage]) {
    try {
      const saved = storage.getItem(SESSION_KEY);
      if (saved) return { storage, value: JSON.parse(saved) };
    } catch { storage.removeItem(SESSION_KEY); }
  }
  return null;
}

function saveSession(session, remember) {
  window.localStorage.removeItem(SESSION_KEY);
  window.sessionStorage.removeItem(SESSION_KEY);
  (remember ? window.localStorage : window.sessionStorage).setItem(SESSION_KEY, JSON.stringify(session));
  window.dispatchEvent(new CustomEvent("lms:auth", { detail: session.user }));
}

export function clearSession() {
  window.localStorage.removeItem(SESSION_KEY);
  window.sessionStorage.removeItem(SESSION_KEY);
  window.dispatchEvent(new CustomEvent("lms:auth", { detail: null }));
}

async function request(path, options = {}, retry = true) {
  const current = getSession();
  const headers = new Headers(options.headers || {});
  if (options.body && !(options.body instanceof FormData)) headers.set("Content-Type", "application/json");
  if (current?.value?.access_token) headers.set("Authorization", `Bearer ${current.value.access_token}`);
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, { ...options, headers });
  } catch (cause) {
<<<<<<< HEAD
    const destination = API_BASE || `${window.location.origin}/api (Vite proxy to 127.0.0.1:5000)`;
    console.error("LMS API network request failed:", cause);
    throw new Error(`Could not reach the LMS API at ${destination}. Confirm that Express is listening on port 5000 and that Vite is running with its API proxy.`);
=======
    if (cause?.name === "AbortError") throw new Error(`The request to ${path} was cancelled or timed out.`);
    if (API_BASE) throw new Error(`The configured API origin ${API_BASE} could not be reached. Check that Express is running and that CLIENT_ORIGIN allows this frontend.`);
    throw new Error(`The Vite development server at ${window.location.origin} could not be reached. Restart both apps with npm run dev:all.`);
>>>>>>> main
  }
  if (response.status === 401 && retry && current?.value?.refresh_token && path !== "/api/auth/login") {
    const refreshed = await fetch(`${API_BASE}/api/auth/refresh`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: current.value.refresh_token }),
    }).catch(() => null);
    if (refreshed?.ok) {
      const next = await refreshed.json();
      saveSession(next, current.storage === window.localStorage);
      return request(path, options, false);
    }
    clearSession();
  }
  let data = null;
  let responseText = "";
  if (response.status !== 204) {
    const contentType = response.headers.get("content-type") || "";
    if (contentType.includes("json")) data = await response.json().catch(() => ({}));
    else responseText = await response.text().catch(() => "");
  }
  if (!response.ok) {
    if (/econnrefused|econnreset|enotfound|connect to .* failed/i.test(responseText)) {
      throw new Error("The Express backend is unavailable at 127.0.0.1:5000. Start it together with Vite using npm run dev:all.");
    }
    if (/proxy error|error occurred while trying to proxy/i.test(responseText)) {
      throw new Error("Vite failed to proxy this request. Check the /api proxy target in vite.config.js (http://127.0.0.1:5000), then restart Vite.");
    }
    throw new Error(data?.error || data?.message || `The backend API returned HTTP ${response.status}${response.statusText ? ` (${response.statusText})` : ""}.`);
  }
  return data;
}

export const api = {
  request,
  health: () => request("/api/health", {}, false),
  login: async (email, password, remember) => {
    const session = await request("/api/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }, false);
    saveSession(session, remember);
    return session.user;
  },
  register: (details) => request("/api/auth/register", { method: "POST", body: JSON.stringify(details) }, false),
  me: () => request("/api/auth/me"),
  books: () => request("/api/books"),
  book: (id) => request(`/api/books/${encodeURIComponent(id)}`),
  saveBook: (book) => request(book.id ? `/api/books/${book.id}` : "/api/books", {
    method: book.id ? "PUT" : "POST", body: JSON.stringify(book),
  }),
  deleteBook: (id) => request(`/api/books/${id}`, { method: "DELETE" }),
  categories: () => request("/api/categories"),
  saveCategory: (category) => request(category.id ? `/api/categories/${category.id}` : "/api/categories", {
    method: category.id ? "PUT" : "POST", body: JSON.stringify(category),
  }),
  deleteCategory: (id) => request(`/api/categories/${id}`, { method: "DELETE" }),
  members: () => request("/api/members"),
  member: (id) => request(`/api/members/${id}`),
  updateMember: (id, changes) => request(`/api/members/${id}`, { method: "PATCH", body: JSON.stringify(changes) }),
  borrowings: () => request("/api/borrowings"),
  borrow: (copyId) => request("/api/borrowings", { method: "POST", body: JSON.stringify({ book_copy_ids: [copyId] }) }),
  returnBorrowing: (id) => request(`/api/borrowings/${id}/return`, { method: "POST", body: "{}" }),
  fines: () => request("/api/fines"),
  updateProfile: (changes) => request("/api/profile", { method: "PATCH", body: JSON.stringify(changes) }),
};

export function mapBook(row) {
  return {
    ...row, category: row.category || "Uncategorized", year: row.publication_year || "—",
    synopsis: row.description || "No description has been added yet.", description: row.description,
    stock: Number(row.stock || 0), available: Number(row.available || 0),
    availableCopyIds: row.available_copy_ids || [], coverUrl: row.cover_image_url || "",
    featured: false, tone: "sage",
  };
}

export function mapMember(row) {
  return {
    ...row, fullName: row.full_name, joinedAt: row.created_at?.slice(0, 10) || "",
    department: "", status: "Member", phone: row.phone || "",
  };
}

export function mapLoan(row, books = [], members = []) {
  const item = row.items?.[0] || {};
  const member = members.find((person) => person.id === row.member_id) || (row.member_name ? {
    id: row.member_id, fullName: row.member_name, email: row.member_email,
  } : undefined);
  const book = books.find((entry) => entry.id === item.book_id) || (item.title ? {
    id: item.book_id, title: item.title, author: item.author || "", isbn: item.isbn || "",
  } : undefined);
  const dueAt = typeof row.due_date === "string" ? row.due_date.slice(0, 10) : "";
  const returnedAt = row.returned_at ? String(row.returned_at).slice(0, 10) : null;
  const status = returnedAt ? "Returned" : dueAt < new Date().toISOString().slice(0, 10) ? "Overdue" : "Borrowed";
  return {
    ...row, id: row.id, memberId: row.member_id, bookId: item.book_id,
    borrowedAt: String(row.borrowed_at || "").slice(0, 10), dueAt, returnedAt,
    member, book, status, daysLate: Math.max(0, Math.ceil((Date.now() - new Date(`${dueAt}T00:00:00Z`)) / 86400000)),
  };
}
