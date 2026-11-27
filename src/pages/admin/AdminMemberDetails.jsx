import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import AdminMemberForm from "../../components/admin/AdminMemberForm";
import { AdminAvatar, AdminPageIntro, AdminStatus } from "../../components/admin/AdminUI";
import Icon from "../../components/Icon";
import { useAdmin } from "../../context/useAdmin";
import { formatDate } from "../../utils/date";

function AdminMemberDetails() {
  const { memberId } = useParams();
  const { members, loans, activeLoans, toggleMemberStatus, saveMember } = useAdmin();
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const member = members.find((item) => item.id === memberId);
  const memberLoans = loans
    .filter((loan) => loan.memberId === memberId)
    .sort((a, b) => b.borrowedAt.localeCompare(a.borrowedAt));
  const currentLoans = activeLoans.filter((loan) => loan.memberId === memberId);
  const overdue = currentLoans.filter((loan) => loan.status === "Overdue");

  if (!member) {
    return (
      <div className="admin-page-stack">
        <section className="admin-panel admin-not-found">
          <span className="admin-empty__icon"><Icon name="users" size={20} /></span>
          <h2>This member isn’t in the directory</h2>
          <p>The profile may have been removed or the address may be out of date.</p>
          <Link className="admin-button admin-button--primary" to="/admin/members">Back to members</Link>
        </section>
      </div>
    );
  }

  function saveChanges(updatedMember) {
    const result = saveMember(updatedMember);
    if (result?.ok === false) return result;
    setEditing(false);
    setSaved(true);
    return result;
  }

  return (
    <div className="admin-page-stack">
      <div className="admin-back-link"><Link to="/admin/members"><Icon name="chevron" size={14} className="admin-chevron-left" /> Member directory</Link><span>/</span><span>{member.fullName}</span></div>
      <AdminPageIntro
        description="Member profile, circulation activity, and account standing."
        eyebrow="COMMUNITY DIRECTORY"
        title="Member details"
        action={
          <div className="admin-action-group">
            <button className="admin-button admin-button--outline" onClick={() => toggleMemberStatus(member.id)} type="button"><Icon name="shield" size={15} /> {member.status === "Active" ? "Suspend account" : "Activate account"}</button>
            <button className="admin-button admin-button--primary" onClick={() => setEditing(true)} type="button"><Icon name="edit" size={15} /> Edit profile</button>
          </div>
        }
      />
      {saved && <div className="admin-flash" role="status"><Icon name="check" size={16} /> Member profile updated.<button aria-label="Dismiss message" onClick={() => setSaved(false)} type="button"><Icon name="close" size={14} /></button></div>}
      <section className="admin-member-profile-panel">
        <div className="admin-member-profile">
          <AdminAvatar name={member.fullName} tone={1} />
          <div>
            <div className="admin-member-profile__name"><h3>{member.fullName}</h3><AdminStatus status={member.status}>{member.status}</AdminStatus></div>
            <span className="admin-member-profile__id">{member.id} · Member since {formatDate(member.joinedAt, { month: "long", year: "numeric" })}</span>
          </div>
        </div>
        <div className="admin-member-profile__contact">
          <span><Icon name="mail" size={15} /> {member.email}</span>
          <span><Icon name="user" size={15} /> {member.department}</span>
          <span><Icon name="activity" size={15} /> {member.phone || "Phone not provided"}</span>
        </div>
      </section>
      <div className="admin-stats-grid admin-stats-grid--three">
        <article className="admin-detail-stat"><span className="admin-detail-stat__icon"><Icon name="books" size={18} /></span><span>Currently borrowed</span><strong>{currentLoans.length}<small> / 2</small></strong></article>
        <article className="admin-detail-stat"><span className="admin-detail-stat__icon admin-detail-stat__icon--lavender"><Icon name="history" size={18} /></span><span>Total borrowing records</span><strong>{memberLoans.length}</strong></article>
        <article className="admin-detail-stat"><span className="admin-detail-stat__icon admin-detail-stat__icon--rose"><Icon name="warning" size={18} /></span><span>Overdue records</span><strong>{overdue.length}</strong></article>
      </div>
      {currentLoans.length > 0 && (
        <section className="admin-panel">
          <div className="admin-panel__heading"><div><span className="admin-eyebrow">ON THEIR SHELF</span><h3>Currently borrowed books</h3></div><Link className="admin-panel__link-text" to={`/admin/borrowing?member=${member.id}`}>All records <Icon name="arrow" size={13} /></Link></div>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>Title</th><th>Borrowed</th><th>Due date</th><th>Status</th><th /></tr></thead>
              <tbody>
                {currentLoans.map((loan) => (
                  <tr key={loan.id}>
                    <td><Link className="admin-text-link" to={`/admin/books/${loan.bookId}`}>{loan.book?.title ?? "Removed title"}</Link></td>
                    <td>{formatDate(loan.borrowedAt)}</td><td>{formatDate(loan.dueAt)}</td>
                    <td><AdminStatus status={loan.status}>{loan.status}</AdminStatus></td>
                    <td><Link className="admin-action-button" aria-label={`View record ${loan.id}`} to={`/admin/borrowing/${loan.id}`}><Icon name="eye" size={15} /></Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      <section className="admin-panel">
        <div className="admin-panel__heading"><div><span className="admin-eyebrow">MEMBER ACTIVITY</span><h3>Borrowing history</h3></div><span className="admin-panel__period">{memberLoans.length} total records</span></div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead><tr><th>Book</th><th>Borrowed</th><th>Due date</th><th>Returned</th><th>Status</th><th /></tr></thead>
            <tbody>
              {memberLoans.map((loan) => (
                <tr key={loan.id}>
                  <td><Link className="admin-text-link" to={`/admin/books/${loan.bookId}`}>{loan.book?.title ?? "Removed title"}</Link></td>
                  <td>{formatDate(loan.borrowedAt)}</td><td>{formatDate(loan.dueAt)}</td><td>{loan.returnedAt ? formatDate(loan.returnedAt) : "—"}</td>
                  <td><AdminStatus status={loan.status}>{loan.status}</AdminStatus></td>
                  <td><Link className="admin-action-button" aria-label={`View record ${loan.id}`} to={`/admin/borrowing/${loan.id}`}><Icon name="eye" size={15} /></Link></td>
                </tr>
              ))}
            </tbody>
          </table>
          {!memberLoans.length && <div className="admin-table-empty">No borrowing records for this member yet.</div>}
        </div>
      </section>
      {editing && <AdminMemberForm member={member} onClose={() => setEditing(false)} onSave={saveChanges} />}
    </div>
  );
}

export default AdminMemberDetails;
