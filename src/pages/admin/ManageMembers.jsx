import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import AdminMemberForm from "../../components/admin/AdminMemberForm";
import {
  AdminAvatar,
  AdminEmpty,
  AdminPageIntro,
  AdminPagination,
  AdminStatus,
} from "../../components/admin/AdminUI";
import Icon from "../../components/Icon";
import Modal from "../../components/Modal";
import { useAdmin } from "../../context/useAdmin";
import { formatDate } from "../../utils/date";

const PAGE_SIZE = 7;

function ManageMembers() {
  const { members, loans, activeLoans, saveMember, toggleMemberStatus, deleteMember } = useAdmin();
  const [searchParams, setSearchParams] = useSearchParams();
  const [statusFilter, setStatusFilter] = useState("All members");
  const [sort, setSort] = useState("name");
  const [page, setPage] = useState(1);
  const [memberForm, setMemberForm] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [feedback, setFeedback] = useState("");
  const query = searchParams.get("search") ?? "";
  const formOpen = memberForm !== null || searchParams.get("new") === "1";

  const visibleMembers = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return members
      .filter((member) => {
        const matchesSearch = `${member.fullName} ${member.email} ${member.id} ${member.department}`
          .toLowerCase()
          .includes(needle);
        const matchesStatus =
          statusFilter === "All members" || member.status === statusFilter;
        return matchesSearch && matchesStatus;
      })
      .sort((a, b) =>
        sort === "recent"
          ? b.joinedAt.localeCompare(a.joinedAt)
          : a.fullName.localeCompare(b.fullName),
      );
  }, [members, query, sort, statusFilter]);
  const pages = Math.ceil(visibleMembers.length / PAGE_SIZE);
  const currentPage = Math.min(page, Math.max(1, pages));
  const pagedMembers = visibleMembers.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  function updateSearch(value) {
    const next = new URLSearchParams(searchParams);
    if (value) next.set("search", value);
    else next.delete("search");
    next.delete("new");
    setSearchParams(next, { replace: true });
    setPage(1);
  }

  function closeForm() {
    setMemberForm(null);
    if (searchParams.has("new")) {
      const next = new URLSearchParams(searchParams);
      next.delete("new");
      setSearchParams(next, { replace: true });
    }
  }

  function submitMember(member) {
    const result = saveMember(member);
    if (result?.ok === false) return result;
    setFeedback(member.id ? "Member profile updated." : "Member account created.");
    closeForm();
    return result;
  }

  function confirmDelete() {
    const result = deleteMember(deleteTarget.id);
    setFeedback(
      result.ok
        ? `${deleteTarget.fullName} was removed from the member directory.`
        : result.message,
    );
    setDeleteTarget(null);
  }

  return (
    <div className="admin-page-stack">
      <AdminPageIntro
        description="A welcoming community starts with thoughtful member support."
        eyebrow="COMMUNITY DIRECTORY"
        title="Member management"
        action={
          <button className="admin-button admin-button--primary" onClick={() => setMemberForm({})} type="button">
            <Icon name="plus" size={16} /> Add new member
          </button>
        }
      />
      {feedback && (
        <div className={`admin-flash${feedback.includes("can't") || feedback.includes("cannot") ? " admin-flash--warning" : ""}`} role="status">
          <Icon name={feedback.includes("can't") || feedback.includes("cannot") ? "warning" : "check"} size={16} />
          <span>{feedback}</span>
          <button aria-label="Dismiss message" onClick={() => setFeedback("")} type="button"><Icon name="close" size={14} /></button>
        </div>
      )}
      <section className="admin-panel admin-list-panel">
        <div className="admin-list-toolbar">
          <label className="admin-search-field">
            <Icon name="search" size={17} />
            <span className="visually-hidden">Search member name, email or ID</span>
            <input onChange={(event) => updateSearch(event.target.value)} placeholder="Search name, email, or member ID..." value={query} />
            {query && <button aria-label="Clear member search" onClick={() => updateSearch("")} type="button"><Icon name="close" size={14} /></button>}
          </label>
          <label className="admin-filter-select">
            <Icon name="filter" size={15} />
            <span className="visually-hidden">Filter account status</span>
            <select onChange={(event) => { setStatusFilter(event.target.value); setPage(1); }} value={statusFilter}>
              <option>All members</option><option>Active</option><option>Suspended</option>
            </select>
          </label>
          <label className="admin-filter-select admin-filter-select--sort">
            <span>Sort:</span>
            <select onChange={(event) => setSort(event.target.value)} value={sort}>
              <option value="name">Name A–Z</option><option value="recent">Recently joined</option>
            </select>
          </label>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table admin-members-table">
            <thead>
              <tr><th>Member</th><th>Member ID</th><th>Currently borrowed</th><th>Records</th><th>Joined</th><th>Status</th><th><span className="visually-hidden">Actions</span></th></tr>
            </thead>
            <tbody>
              {pagedMembers.map((member, index) => {
                const current = activeLoans.filter((loan) => loan.memberId === member.id).length;
                const total = loans.filter((loan) => loan.memberId === member.id).length;
                return (
                  <tr key={member.id}>
                    <td>
                      <span className="admin-member-cell">
                        <AdminAvatar name={member.fullName} tone={index} />
                        <span><Link className="admin-table-name" to={`/admin/members/${member.id}`}>{member.fullName}</Link><small>{member.email}</small></span>
                      </span>
                    </td>
                    <td className="admin-mono">{member.id}</td>
                    <td><span className={`admin-borrow-count${current === 2 ? " admin-borrow-count--full" : ""}`}>{current} <small>/ 2</small></span></td>
                    <td>{total}</td>
                    <td>{formatDate(member.joinedAt)}</td>
                    <td><AdminStatus status={member.status}>{member.status}</AdminStatus></td>
                    <td>
                      <div className="admin-row-actions">
                        <Link aria-label={`View ${member.fullName}`} className="admin-action-button" title="View member" to={`/admin/members/${member.id}`}><Icon name="eye" size={15} /></Link>
                        <button aria-label={`Edit ${member.fullName}`} className="admin-action-button" onClick={() => setMemberForm(member)} title="Edit member" type="button"><Icon name="edit" size={15} /></button>
                        <button aria-label={`${member.status === "Active" ? "Suspend" : "Activate"} ${member.fullName}`} className={`admin-action-button${member.status === "Active" ? " admin-action-button--warning" : ""}`} onClick={() => toggleMemberStatus(member.id)} title={member.status === "Active" ? "Suspend account" : "Activate account"} type="button"><Icon name="shield" size={15} /></button>
                        <button aria-label={`Delete ${member.fullName}`} className="admin-action-button admin-action-button--danger" onClick={() => setDeleteTarget(member)} title="Delete member" type="button"><Icon name="trash" size={15} /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!pagedMembers.length && (
            <AdminEmpty
              description="Try searching by another name, email, or member ID."
              title="No members found"
              action={<button className="admin-button admin-button--outline" onClick={() => { updateSearch(""); setStatusFilter("All members"); }} type="button">Clear filters</button>}
            />
          )}
        </div>
        <AdminPagination page={currentPage} pages={pages} pageSize={PAGE_SIZE} total={visibleMembers.length} onChange={setPage} />
      </section>
      {formOpen && (
        <AdminMemberForm
          member={memberForm?.id ? memberForm : undefined}
          onClose={closeForm}
          onSave={submitMember}
        />
      )}
      {deleteTarget && (
        <Modal
          className="admin-confirm-modal"
          footer={(
            <>
              <button className="admin-button admin-button--quiet" onClick={() => setDeleteTarget(null)} type="button">Keep member</button>
              <button className="admin-button admin-button--danger" onClick={confirmDelete} type="button"><Icon name="trash" size={15} /> Delete member</button>
            </>
          )}
          onClose={() => setDeleteTarget(null)}
          title="Remove this member?"
        >
          <div className="admin-confirm-content">
            <span className="admin-confirm-icon"><Icon name="warning" size={21} /></span>
            <p><strong>{deleteTarget.fullName}</strong> and their directory profile will be removed. Borrowing records are kept for reporting.</p>
            {activeLoans.some((loan) => loan.memberId === deleteTarget.id) && <span className="admin-inline-warning">This member has active books on loan. Return them before deleting the account.</span>}
          </div>
        </Modal>
      )}
    </div>
  );
}

export default ManageMembers;
