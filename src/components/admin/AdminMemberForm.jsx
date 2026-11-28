import { useState } from "react";
import Icon from "../Icon";
import Modal from "../Modal";

function AdminMemberForm({ member, onClose, onSave }) {
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const result = await onSave({
      ...(member ?? {}),
      id: member?.id,
      fullName: String(form.get("fullName")).trim(),
      email: String(form.get("email")).trim(),
      department: String(form.get("department")).trim(),
      phone: String(form.get("phone")).trim(),
      status: member?.status ?? "Active",
    });
    if (result?.ok === false) setError(result.message);
    else onClose();
  }

  return (
    <Modal
      className="admin-form-modal admin-member-form-modal"
      onClose={onClose}
      title={member ? "Edit member profile" : "Add a new member"}
      footer={null}
    >
      <form className="admin-form" onSubmit={submit}>
        {error && <div className="admin-form-alert" role="alert">{error}</div>}
        <div className="admin-form-grid">
          <label className="admin-field admin-field--wide">
            <span>Full name</span>
            <input autoComplete="name" defaultValue={member?.fullName ?? ""} name="fullName" required />
          </label>
          <label className="admin-field admin-field--wide">
            <span>Email address</span>
            <input autoComplete="email" defaultValue={member?.email ?? ""} name="email" required type="email" readOnly={Boolean(member?.id)} />
          </label>
          <label className="admin-field">
            <span>Department</span>
            <input defaultValue={member?.department ?? ""} name="department" required disabled={Boolean(member?.id)} />
          </label>
          <label className="admin-field">
            <span>Phone number</span>
            <input autoComplete="tel" defaultValue={member?.phone ?? ""} name="phone" />
          </label>
        </div>
        <div className="admin-form__footer">
          <button className="admin-button admin-button--quiet" onClick={onClose} type="button">Cancel</button>
          <button className="admin-button admin-button--primary" type="submit"><Icon name="check" size={15} /> Save member</button>
        </div>
      </form>
    </Modal>
  );
}

export default AdminMemberForm;
