import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import AdminBookForm from "../../components/admin/AdminBookForm";
import {
  AdminEmpty,
  AdminPageIntro,
  AdminPagination,
  AdminStatus,
} from "../../components/admin/AdminUI";
import BookCover from "../../components/BookCover";
import Icon from "../../components/Icon";
import Modal from "../../components/Modal";
import { useAdmin } from "../../context/useAdmin";

const PAGE_SIZE = 7;

function ManageBooks() {
  const { books, categories, activeLoans, availableCopies, saveBook, deleteBook } = useAdmin();
  const [searchParams, setSearchParams] = useSearchParams();
  const [category, setCategory] = useState("All categories");
  const [availability, setAvailability] = useState(
    searchParams.get("availability") ?? "all",
  );
  const [sort, setSort] = useState("title");
  const [page, setPage] = useState(1);
  const [formBook, setFormBook] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [feedback, setFeedback] = useState("");
  const query = searchParams.get("search") ?? "";
  const categoryNames = useMemo(
    () => ["All categories", ...categories.map((categoryItem) => categoryItem.name)],
    [categories],
  );

  const visibleBooks = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return books
      .filter((book) => {
        const matchesSearch = `${book.title} ${book.author} ${book.isbn}`
          .toLowerCase()
          .includes(needle);
        const copies = availableCopies(book);
        const matchesAvailability =
          availability === "all" ||
          (availability === "available" && copies > 0) ||
          (availability === "unavailable" && copies === 0) ||
          (availability === "low" && copies <= 1);
        return (
          matchesSearch &&
          (category === "All categories" || book.category === category) &&
          matchesAvailability
        );
      })
      .sort((a, b) => {
        if (sort === "available") return availableCopies(b) - availableCopies(a);
        if (sort === "stock") return b.stock - a.stock;
        return a.title.localeCompare(b.title);
      });
  }, [availability, availableCopies, books, category, query, sort]);
  const pages = Math.ceil(visibleBooks.length / PAGE_SIZE);
  const currentPage = Math.min(page, Math.max(1, pages));
  const pagedBooks = visibleBooks.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );
  const formOpen = formBook !== null || searchParams.get("new") === "1";

  function updateSearch(value) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set("search", value);
    else next.delete("search");
    next.delete("new");
    setSearchParams(next, { replace: true });
    setPage(1);
  }

  function closeForm() {
    setFormBook(null);
    if (searchParams.has("new")) {
      const next = new URLSearchParams(searchParams);
      next.delete("new");
      setSearchParams(next, { replace: true });
    }
  }

  async function submitBook(book) {
    const result = await saveBook(book);
    if (!result.ok) return result;
    setFeedback(book.id ? "Book details updated." : "New title added to the collection.");
    closeForm();
    return result;
  }

  async function confirmDelete() {
    const result = await deleteBook(deleteTarget.id);
    if (!result.ok) {
      setFeedback(result.message);
    } else {
      setFeedback(`${deleteTarget.title} was removed from the collection.`);
    }
    setDeleteTarget(null);
  }

  function setAvailabilityFilter(value) {
    setAvailability(value);
    const next = new URLSearchParams(searchParams);
    if (value === "all") next.delete("availability");
    else next.set("availability", value);
    setSearchParams(next, { replace: true });
    setPage(1);
  }

  return (
    <div className="admin-page-stack">
      <AdminPageIntro
        description="Keep the collection current, balanced, and ready for its next reader."
        eyebrow="COLLECTION & INVENTORY"
        title="Book management"
        action={
          <button
            className="admin-button admin-button--primary"
            onClick={() => setFormBook({})}
            type="button"
          >
            <Icon name="plus" size={16} /> Add new book
          </button>
        }
      />
      {feedback && (
        <div className="admin-flash" role="status">
          <Icon name="check" size={16} />
          <span>{feedback}</span>
          <button aria-label="Dismiss message" onClick={() => setFeedback("")} type="button">
            <Icon name="close" size={15} />
          </button>
        </div>
      )}
      <section className="admin-panel admin-list-panel">
        <div className="admin-list-toolbar">
          <label className="admin-search-field">
            <Icon name="search" size={17} />
            <span className="visually-hidden">Search books by title, author or ISBN</span>
            <input
              onChange={(event) => updateSearch(event.target.value)}
              placeholder="Search title, author, or ISBN..."
              value={query}
            />
            {query && (
              <button aria-label="Clear book search" onClick={() => updateSearch("")} type="button">
                <Icon name="close" size={14} />
              </button>
            )}
          </label>
          <label className="admin-filter-select">
            <Icon name="filter" size={15} />
            <span className="visually-hidden">Filter by category</span>
            <select onChange={(event) => { setCategory(event.target.value); setPage(1); }} value={category}>
              {categoryNames.map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label className="admin-filter-select">
            <span className="visually-hidden">Filter by availability</span>
            <select onChange={(event) => setAvailabilityFilter(event.target.value)} value={availability}>
              <option value="all">Any availability</option>
              <option value="available">Available</option>
              <option value="unavailable">Unavailable</option>
              <option value="low">Low stock</option>
            </select>
          </label>
          <label className="admin-filter-select admin-filter-select--sort">
            <span>Sort:</span>
            <select onChange={(event) => setSort(event.target.value)} value={sort}>
              <option value="title">Title A–Z</option>
              <option value="available">Available copies</option>
              <option value="stock">Total quantity</option>
            </select>
          </label>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table admin-books-table">
            <thead>
              <tr>
                <th>Book</th><th>ISBN</th><th>Category</th><th>Quantity</th>
                <th>Available</th><th>Status</th><th><span className="visually-hidden">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {pagedBooks.map((book) => {
                const available = availableCopies(book);
                const onLoan = activeLoans.filter((loan) => loan.bookId === book.id).length;
                return (
                  <tr key={book.id}>
                    <td>
                      <Link className="admin-book-cell" to={`/admin/books/${book.id}`}>
                        <span className="admin-book-cell__cover"><BookCover book={book} /></span>
                        <span><strong>{book.title}</strong><small>{book.author}</small></span>
                      </Link>
                    </td>
                    <td className="admin-mono">{book.isbn}</td>
                    <td><span className="admin-category-tag">{book.category}</span></td>
                    <td><strong>{book.stock}</strong><small className="admin-table-subtext">{onLoan} on loan</small></td>
                    <td><strong>{available}</strong></td>
                    <td><AdminStatus status={available === 0 ? "Unavailable" : available <= 1 ? "Low stock" : "Available"}>{available === 0 ? "Unavailable" : available <= 1 ? "Low stock" : "Available"}</AdminStatus></td>
                    <td>
                      <div className="admin-row-actions">
                        <Link aria-label={`View ${book.title}`} className="admin-action-button" title="View details" to={`/admin/books/${book.id}`}><Icon name="eye" size={15} /></Link>
                        <button aria-label={`Edit ${book.title}`} className="admin-action-button" onClick={() => setFormBook(book)} title="Edit book" type="button"><Icon name="edit" size={15} /></button>
                        <button aria-label={`Delete ${book.title}`} className="admin-action-button admin-action-button--danger" onClick={() => setDeleteTarget(book)} title="Delete book" type="button"><Icon name="trash" size={15} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!pagedBooks.length && (
            <AdminEmpty
              description="Try another search or adjust the collection filters."
              title="No books match those filters"
              action={<button className="admin-button admin-button--outline" onClick={() => { updateSearch(""); setCategory("All categories"); setAvailabilityFilter("all"); }} type="button">Clear filters</button>}
            />
          )}
        </div>
        <AdminPagination
          page={currentPage}
          pages={pages}
          pageSize={PAGE_SIZE}
          total={visibleBooks.length}
          onChange={setPage}
        />
      </section>

      {formOpen && (
        <AdminBookForm
          book={formBook?.id ? formBook : undefined}
          categories={categories}
          onClose={closeForm}
          onSave={submitBook}
        />
      )}
      {deleteTarget && (
        <Modal
          className="admin-confirm-modal"
          footer={(
            <>
              <button className="admin-button admin-button--quiet" onClick={() => setDeleteTarget(null)} type="button">Keep book</button>
              <button className="admin-button admin-button--danger" onClick={confirmDelete} type="button"><Icon name="trash" size={15} /> Delete book</button>
            </>
          )}
          onClose={() => setDeleteTarget(null)}
          title="Remove this title?"
        >
          <div className="admin-confirm-content">
            <span className="admin-confirm-icon"><Icon name="warning" size={21} /></span>
            <p><strong>{deleteTarget.title}</strong> will be removed from the catalog. This action cannot be undone.</p>
            {activeLoans.some((loan) => loan.bookId === deleteTarget.id) && (
              <span className="admin-inline-warning">This title has active loans and cannot be removed until they are returned.</span>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}

export default ManageBooks;
