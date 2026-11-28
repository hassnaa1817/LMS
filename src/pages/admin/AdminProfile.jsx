import { useState } from "react";
import { AdminAvatar, AdminPageIntro } from "../../components/admin/AdminUI";
import Icon from "../../components/Icon";
import { useAdmin } from "../../context/useAdmin";

function AdminProfile() {
  const { admin, updateAdmin, changeAdminPassword } = useAdmin();
  const [fullName, setFullName] = useState(admin?.fullName ?? "");
  const email = admin?.email ?? "";
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [overdueDigest, setOverdueDigest] = useState(true);

  function uploadAvatar(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Choose a supported image file for your profile picture.");
      event.target.value = "";
      return;
    }
    if (file.size > 1024 * 1024) {
      setError("Choose a profile image smaller than 1 MB.");
      event.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateAdmin({ avatarUrl: reader.result });
        setError("");
        setSuccess("Profile picture updated.");
      }
    };
    reader.onerror = () => setError("The profile image couldn't be read. Try another file.");
    reader.readAsDataURL(file);
  }

  async function saveProfile(event) {
    event.preventDefault();
    const saved = await updateAdmin({ fullName: fullName.trim() });
    if (saved) { setSuccess("Profile details updated."); setError(""); }
    else { setError("Profile details could not be saved. Check the connection and try again."); setSuccess(""); }
  }

  function savePassword(event) {
    event.preventDefault();
    if (newPassword !== confirmPassword) {
      setError("The new password and confirmation do not match.");
      setSuccess("");
      return;
    }
    if (newPassword.length < 8) {
      setError("Choose a password with at least 8 characters.");
      setSuccess("");
      return;
    }
    const result = changeAdminPassword(currentPassword, newPassword);
    if (!result.ok) {
      setError(result.message);
      setSuccess("");
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setError("");
    setSuccess("Your administrator password has been updated for this session.");
  }

  return (
    <div className="admin-page-stack">
      <AdminPageIntro
        description="Manage your administrator identity and notification preferences."
        eyebrow="WORKSPACE PREFERENCES"
        title="Profile & settings"
      />
      {success && <div className="admin-flash" role="status"><Icon name="check" size={16} />{success}<button aria-label="Dismiss message" onClick={() => setSuccess("")} type="button"><Icon name="close" size={14} /></button></div>}
      {error && <div className="admin-flash admin-flash--warning" role="alert"><Icon name="warning" size={16} />{error}<button aria-label="Dismiss message" onClick={() => setError("")} type="button"><Icon name="close" size={14} /></button></div>}
      <div className="admin-profile-layout">
        <aside className="admin-profile-card">
          <div className="admin-profile-card__wash" />
          <label className="admin-profile-avatar-wrap">
            <AdminAvatar image={admin?.avatarUrl} name={admin?.fullName ?? "Jordan Lee"} tone={2} />
            <span><Icon name="upload" size={14} /></span>
            <input accept="image/png,image/jpeg,image/webp" aria-label="Upload profile picture" onChange={uploadAvatar} type="file" />
          </label>
          <h3>{admin?.fullName}</h3>
          <span>{admin?.email}</span>
          <span className="admin-profile-card__role"><Icon name="shield" size={14} /> {admin?.role}</span>
          <div className="admin-profile-card__meta"><span>WORKSPACE</span><strong>President University Library</strong></div>
          <div className="admin-profile-card__meta"><span>ACCESS LEVEL</span><strong>Library operations</strong></div>
        </aside>
        <div className="admin-profile-forms">
          <form className="admin-panel admin-settings-form" onSubmit={saveProfile}>
            <div className="admin-panel__heading"><div><span className="admin-eyebrow">YOUR ACCOUNT</span><h3>Personal information</h3></div><span className="admin-panel__heading-icon"><Icon name="user" size={17} /></span></div>
            <div className="admin-form-grid">
              <label className="admin-field"><span>Full name</span><input autoComplete="name" onChange={(event) => setFullName(event.target.value)} required value={fullName} /></label>
              <label className="admin-field"><span>Email address</span><input autoComplete="email" readOnly required type="email" value={email} /></label>
              <label className="admin-field admin-field--wide"><span>Role</span><input disabled value={admin?.role ?? ""} /></label>
            </div>
            <div className="admin-form__footer"><span className="admin-form__hint">Your profile details are saved to the library database.</span><button className="admin-button admin-button--primary" type="submit"><Icon name="check" size={15} /> Save changes</button></div>
          </form>
          <form className="admin-panel admin-settings-form" onSubmit={savePassword}>
            <div className="admin-panel__heading"><div><span className="admin-eyebrow">ACCOUNT SECURITY</span><h3>Change password</h3></div><span className="admin-panel__heading-icon admin-panel__heading-icon--lavender"><Icon name="shield" size={17} /></span></div>
            <div className="admin-form-grid">
              <label className="admin-field admin-field--wide"><span>Current password</span><input autoComplete="current-password" onChange={(event) => setCurrentPassword(event.target.value)} required type="password" value={currentPassword} /></label>
              <label className="admin-field"><span>New password</span><input autoComplete="new-password" minLength="8" onChange={(event) => setNewPassword(event.target.value)} required type="password" value={newPassword} /></label>
              <label className="admin-field"><span>Confirm new password</span><input autoComplete="new-password" onChange={(event) => setConfirmPassword(event.target.value)} required type="password" value={confirmPassword} /></label>
            </div>
            <div className="admin-form__footer"><span className="admin-form__hint">At least 8 characters. Demo changes last for this session.</span><button className="admin-button admin-button--outline" type="submit">Update password</button></div>
          </form>
          <section className="admin-panel admin-settings-form">
            <div className="admin-panel__heading"><div><span className="admin-eyebrow">WORKSPACE PREFERENCES</span><h3>Notification settings</h3></div><span className="admin-panel__heading-icon"><Icon name="bell" size={17} /></span></div>
            <label className="admin-setting-toggle"><span><strong>Library activity updates</strong><small>Receive a note when a member borrows or returns a book.</small></span><input checked={emailNotifications} onChange={(event) => setEmailNotifications(event.target.checked)} type="checkbox" /><i /></label>
            <label className="admin-setting-toggle"><span><strong>Daily overdue digest</strong><small>Keep overdue books visible in your operations summary.</small></span><input checked={overdueDigest} onChange={(event) => setOverdueDigest(event.target.checked)} type="checkbox" /><i /></label>
          </section>
        </div>
      </div>
    </div>
  );
}

export default AdminProfile;
