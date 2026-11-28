import { useMemo, useState } from "react";
import {
  AdminEmpty,
  AdminPageIntro,
  AdminPagination,
  AdminStatCard,
} from "../../components/admin/AdminUI";
import Icon from "../../components/Icon";
import Modal from "../../components/Modal";
import { useAdmin } from "../../context/useAdmin";
import { formatDate } from "../../utils/date";

const PAGE_SIZE = 8;

function ManageCategories() {
  const { categories, books, loading, error, saveCategory, deleteCategory } = useAdmin();
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [feedback, setFeedback] = useState("");
  const [saving, setSaving] = useState(false);

  const bookCounts = useMemo(() => {
    const counts = new Map();
    for (const book of books) {
      const name = book.category;
      counts.set(name, (counts.get(name) || 0) + 1);
    }
    return counts;
  }, [books]);
  const uncategorizedCount = bookCounts.get("Uncategorized") || 0;
  const matchingCategories = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return categories
      .filter((category) => `${category.name} ${category.description || ""}`.toLowerCase().includes(needle))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [categories, query]);
  const pages = Math.ceil(matchingCategories.length / PAGE_SIZE);
  const currentPage = Math.min(page, Math.max(pages, 1));
  const visibleCategories = matchingCategories.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const totalCategorizedBooks = books.length - uncategorizedCount;

  function updateSearch(value) {
    setQuery(value);
    setPage(1);
  }

  async function submitCategory(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const category = {
      ...(editing?.id ? { id: editing.id } : {}),
      name: String(form.get("name") || "").trim(),
      description: String(form.get("description") || "").trim(),
    };
    setSaving(true);
    setFeedback("");
    const result = await saveCategory(category);
    setSaving(false);
    if (!result.ok) { setFeedback(result.message); return; }
    setEditing(null);
    setFeedback(editing?.id ? "Category updated." : "Category added.");
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setSaving(true);
    setFeedback("");
    const result = await deleteCategory(deleteTarget.id);
    setSaving(false);
    if (result.ok) setFeedback(`“${deleteTarget.name}” was deleted.`);
    else setFeedback(result.message);
    setDeleteTarget(null);
  }

  return (
    <div className="admin-page-stack admin-categories-page">
      <AdminPageIntro
        description="Organize the collection so readers can find the subjects they care about."
        eyebrow="COLLECTION ORGANIZATION"
        title="Categories"
        action={(
          <button className="admin-button admin-button--primary admin-category-add" onClick={() => setEditing({})} type="button">
            <Icon name="plus" size={16} /> Add Category
          </button>
        )}
      />

      {error && <div className="admin-flash admin-flash--warning" role="alert"><Icon name="warning" size={15} />{error}</div>}
      {feedback && (
        <div className={`admin-flash${/could not|failed|already exists|conflict/i.test(feedback) ? " admin-flash--warning" : ""}`} role="status">
          <Icon name={/could not|failed|already exists|conflict/i.test(feedback) ? "warning" : "check"} size={15} />
          <span>{feedback}</span>
          <button aria-label="Dismiss message" onClick={() => setFeedback("")} type="button"><Icon name="close" size={14} /></button>
        </div>
      )}

      <section aria-label="Category summary" className="admin-stats-grid admin-stats-grid--three admin-category-stats">
        <AdminStatCard label="Total categories" value={categories.length} icon="grid" change="In your library catalog" tone="teal" />
        <AdminStatCard label="Titles categorized" value={totalCategorizedBooks} icon="books" change="Linked to a category" tone="blue" />
        <AdminStatCard label="Uncategorized titles" value={uncategorizedCount} icon="bookmark" change="Ready to organize" tone="lavender" />
      </section>

      <section className="admin-panel admin-list-panel admin-category-panel">
        <div className="admin-panel__heading admin-category-panel__heading">
          <div><span className="admin-eyebrow">LIBRARY TAXONOMY</span><h3>All categories</h3></div>
          <span className="admin-panel__period">{categories.length} {categories.length === 1 ? "category" : "categories"}</span>
        </div>
        <div className="admin-list-toolbar admin-category-toolbar">
          <label className="admin-search-field">
            <Icon name="search" size={17} />
            <span className="visually-hidden">Search categories</span>
            <input onChange={(event) => updateSearch(event.target.value)} placeholder="Search category name or description…" type="search" value={query} />
            {query && <button aria-label="Clear category search" onClick={() => updateSearch("")} type="button"><Icon name="close" size={14} /></button>}
          </label>
        </div>
        <div className="admin-table-wrap admin-category-table-wrap">
          <table className="admin-table admin-categories-table">
            <thead><tr><th>Category</th><th>Description</th><th>Books</th><th>Added</th><th><span className="visually-hidden">Actions</span></th></tr></thead>
            <tbody>
              {visibleCategories.map((category) => (
                <tr key={category.id}>
                  <td>
                    <span className="admin-category-name">
                      <span className="admin-category-name__icon"><Icon name="grid" size={17} /></span>
                      <strong>{category.name}</strong>
                    </span>
                  </td>
                  <td className="admin-category-description">{category.description || <span className="admin-category-muted">No description</span>}</td>
                  <td><span className="admin-category-count"><Icon name="books" size={14} />{bookCounts.get(category.name) || 0}</span></td>
                  <td className="admin-category-date">{category.created_at ? formatDate(String(category.created_at).slice(0, 10)) : "—"}</td>
                  <td>
                    <div className="admin-row-actions">
                      <button aria-label={`Edit ${category.name}`} className="admin-action-button" onClick={() => setEditing(category)} title="Edit category" type="button"><Icon name="edit" size={15} /></button>
                      <button aria-label={`Delete ${category.name}`} className="admin-action-button admin-action-button--danger" onClick={() => setDeleteTarget(category)} title="Delete category" type="button"><Icon name="trash" size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!loading && matchingCategories.length === 0 && (
            <AdminEmpty
              description={query ? "Try another search, or clear the filter to see all categories." : "Create your first category to start organizing the catalog."}
              title={query ? "No categories match your search" : "No categories yet"}
              action={query
                ? <button className="admin-button admin-button--outline" onClick={() => updateSearch("")} type="button">Clear search</button>
                : <button className="admin-button admin-button--primary" onClick={() => setEditing({})} type="button"><Icon name="plus" size={15} /> Add Category</button>}
            />
          )}
          {loading && !categories.length && <div className="admin-category-loading" role="status">Loading categories…</div>}
        </div>
        <AdminPagination page={currentPage} pages={pages} pageSize={PAGE_SIZE} total={matchingCategories.length} onChange={setPage} />
      </section>

      {editing !== null && (
        <Modal className="admin-form-modal admin-category-modal" onClose={() => setEditing(null)} title={editing.id ? "Edit category" : "Add category"}>
          <form className="admin-form" onSubmit={submitCategory}>
            <label className="admin-field">
              <span>Category name</span>
              <input autoFocus defaultValue={editing.name || ""} maxLength={120} name="name" placeholder="e.g. Environmental Studies" required />
            </label>
            <label className="admin-field">
              <span>Description <small>(optional)</small></span>
              <textarea defaultValue={editing.description || ""} maxLength={500} name="description" placeholder="A short note to help describe this subject area." rows={4} />
            </label>
            {feedback && <div className="admin-form-alert" role="alert">{feedback}</div>}
            <div className="admin-form__footer">
              <button className="admin-button admin-button--quiet" disabled={saving} onClick={() => setEditing(null)} type="button">Cancel</button>
              <button className="admin-button admin-button--primary" disabled={saving} type="submit"><Icon name="check" size={15} />{saving ? "Saving…" : editing.id ? "Save changes" : "Add category"}</button>
            </div>
          </form>
        </Modal>
      )}

      {deleteTarget && (
        <Modal className="admin-confirm-modal" onClose={() => setDeleteTarget(null)} title="Delete this category?" footer={(
          <>
            <button className="admin-button admin-button--quiet" disabled={saving} onClick={() => setDeleteTarget(null)} type="button">Cancel</button>
            <button className="admin-button admin-button--danger" disabled={saving} onClick={confirmDelete} type="button"><Icon name="trash" size={15} />{saving ? "Deleting…" : "Delete category"}</button>
          </>
        )}>
          <div className="admin-confirm-content">
            <span className="admin-confirm-icon"><Icon name="warning" size={21} /></span>
            <p><strong>{deleteTarget.name}</strong> will be removed. Books in this category will remain in the catalog and become uncategorized.</p>
          </div>
        </Modal>
      )}
    </div>
  );
}

export default ManageCategories;
