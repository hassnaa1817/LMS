import { Link, useParams } from "react-router-dom";
import { useState } from "react";
import AdminBookForm from "../../components/admin/AdminBookForm";
import { AdminPageIntro, AdminStatus } from "../../components/admin/AdminUI";
import BookCover from "../../components/BookCover";
import Icon from "../../components/Icon";
import { useAdmin } from "../../context/useAdmin";
import { formatDate } from "../../utils/date";

function AdminBookDetails() {
  const { bookId } = useParams();
  const { books, categories, loans, activeLoans, availableCopies, saveBook } = useAdmin();
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const book = books.find((item) => item.id === bookId);
  const bookLoans = loans
    .filter((loan) => loan.bookId === bookId)
    .sort((a, b) => b.borrowedAt.localeCompare(a.borrowedAt));

  if (!book) {
    return (
      <div className="admin-page-stack">
        <section className="admin-panel admin-not-found">
          <span className="admin-empty__icon"><Icon name="books" size={20} /></span>
          <h2>This title isn’t in the collection</h2>
          <p>It may have been removed or the address may be out of date.</p>
          <Link className="admin-button admin-button--primary" to="/admin/books">Back to books</Link>
        </section>
      </div>
    );
  }

  const available = availableCopies(book);
  const borrowed = activeLoans.filter((loan) => loan.bookId === book.id).length;

  async function saveChanges(updatedBook) {
    const result = await saveBook(updatedBook);
    if (!result.ok) return result;
    setEditing(false);
    setSaved(true);
    return result;
  }

  return (
    <div className="admin-page-stack">
      <div className="admin-back-link"><Link to="/admin/books"><Icon name="chevron" size={14} className="admin-chevron-left" /> Book collection</Link><span>/</span><span>{book.title}</span></div>
      <AdminPageIntro
        description="A complete inventory and circulation view for this title."
        eyebrow="COLLECTION RECORD"
        title="Book details"
        action={
          <button className="admin-button admin-button--primary" onClick={() => setEditing(true)} type="button"><Icon name="edit" size={15} /> Edit book</button>
        }
      />
      {saved && <div className="admin-flash" role="status"><Icon name="check" size={16} /> Book details saved.<button aria-label="Dismiss message" onClick={() => setSaved(false)} type="button"><Icon name="close" size={14} /></button></div>}
      <section className="admin-book-detail-panel">
        <div className="admin-book-detail-cover"><BookCover book={book} large /></div>
        <div className="admin-book-detail-copy">
          <span className="admin-category-tag">{book.category}</span>
          <h2>{book.title}</h2>
          <p className="admin-book-detail-author">by {book.author}</p>
          <p className="admin-book-detail-description">{book.description ?? book.synopsis}</p>
          <div className="admin-book-detail-facts">
            <div><span>ISBN</span><strong className="admin-mono">{book.isbn}</strong></div>
            <div><span>Publisher</span><strong>{book.publisher ?? "President University Press"}</strong></div>
            <div><span>Published</span><strong>{book.year}</strong></div>
          </div>
          <Link className="admin-inline-link" to={`/admin/borrowing?book=${book.id}`}>View all borrowing records <Icon name="arrow" size={14} /></Link>
        </div>
      </section>
      <div className="admin-stats-grid admin-stats-grid--three">
        <article className="admin-detail-stat"><span className="admin-detail-stat__icon"><Icon name="books" size={18} /></span><span>Total copies</span><strong>{book.stock}</strong></article>
        <article className="admin-detail-stat"><span className="admin-detail-stat__icon admin-detail-stat__icon--mint"><Icon name="bookmark" size={18} /></span><span>Available now</span><strong>{available}</strong></article>
        <article className="admin-detail-stat"><span className="admin-detail-stat__icon admin-detail-stat__icon--lavender"><Icon name="history" size={18} /></span><span>Currently borrowed</span><strong>{borrowed}</strong></article>
      </div>
      <section className="admin-panel">
        <div className="admin-panel__heading">
          <div><span className="admin-eyebrow">CIRCULATION</span><h3>Recent borrowing records</h3></div>
          <span className="admin-panel__period">{bookLoans.length} records</span>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>Member</th><th>Borrowed</th><th>Due date</th><th>Returned</th><th>Status</th><th /></tr></thead>
            <tbody>
              {bookLoans.slice(0, 6).map((loan) => (
                <tr key={loan.id}>
                  <td><Link className="admin-text-link" to={`/admin/members/${loan.memberId}`}>{loan.member?.fullName ?? "Former member"}</Link></td>
                  <td>{formatDate(loan.borrowedAt)}</td>
                  <td>{formatDate(loan.dueAt)}</td>
                  <td>{loan.returnedAt ? formatDate(loan.returnedAt) : "—"}</td>
                  <td><AdminStatus status={loan.status}>{loan.status}</AdminStatus></td>
                  <td><Link className="admin-action-button" aria-label={`View record ${loan.id}`} to={`/admin/borrowing/${loan.id}`}><Icon name="eye" size={15} /></Link></td>
                </tr>
              ))}
            </tbody>
          </table>
          {!bookLoans.length && <div className="admin-table-empty">No borrowing history for this title yet.</div>}
        </div>
      </section>
      {editing && <AdminBookForm book={book} categories={categories} onClose={() => setEditing(false)} onSave={saveChanges} />}
    </div>
  );
}

export default AdminBookDetails;
