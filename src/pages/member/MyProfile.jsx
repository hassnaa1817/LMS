import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Icon from "../../components/Icon";
import { useLibrary } from "../../context/useLibrary";
import { useAdmin } from "../../context/useAdmin";

function MyProfile() {
  const { user, updateProfile, signOut } = useLibrary();
  const { signOutAdmin } = useAdmin();
  const navigate = useNavigate();
  const [fullName, setFullName] = useState(user?.fullName ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [emailUpdates, setEmailUpdates] = useState(true);

  function saveProfile(event) {
    event.preventDefault();
    const updated = updateProfile({
      fullName: fullName.trim(),
      email: email.trim(),
    });
    if (!updated) {
      setError("That email address is already associated with another member.");
      return;
    }
    setError("");
    setSaved(true);
  }

  function handleSignOut() {
    signOut();
    signOutAdmin();
    navigate("/login", { replace: true });
  }

  return (
    <div className="page-stack">
      <header className="page-title-row">
        <div>
          <span className="eyebrow">YOUR ACCOUNT</span>
          <h1>My profile</h1>
          <p>Keep your member details current and your settings comfortable.</p>
        </div>
      </header>

      <section className="profile-layout">
        <aside className="profile-summary">
          <div className="profile-summary__cover" />
          <div className="avatar avatar--profile">
            {user?.fullName
              ?.split(" ")
              .slice(0, 2)
              .map((part) => part.charAt(0))
              .join("")}
          </div>
          <h2>{user?.fullName}</h2>
          <p>{user?.email}</p>
          <span className="member-status">
            <span /> Active member
          </span>
          <div className="profile-summary__id">
            <span>MEMBER ID</span>
            <strong>{user?.memberId}</strong>
          </div>
          <div className="member-since">
            <Icon name="calendar" size={15} /> Member since September 2024
          </div>
        </aside>

        <div className="profile-content">
          <form className="profile-form-card" onSubmit={saveProfile}>
            <div className="profile-section-heading">
              <div>
                <span className="eyebrow">PERSONAL INFORMATION</span>
                <h2>Your details</h2>
              </div>
              <span className="profile-edit-icon">
                <Icon name="user" size={18} />
              </span>
            </div>
            <div className="profile-form-grid">
              <label className="field">
                <span>Full name</span>
                <input
                  autoComplete="name"
                  onChange={(event) => {
                    setFullName(event.target.value);
                    setSaved(false);
                  }}
                  required
                  value={fullName}
                />
              </label>
              <label className="field">
                <span>Email address</span>
                <input
                  autoComplete="email"
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setSaved(false);
                  }}
                  required
                  type="email"
                  value={email}
                />
              </label>
              <label className="field">
                <span>Membership type</span>
                <input disabled value="Undergraduate member" />
              </label>
              <label className="field">
                <span>Borrowing limit</span>
                <input disabled value="2 books at a time" />
              </label>
            </div>
            {error && (
              <div className="form-alert form-alert--error" role="alert">
                <Icon name="close" size={16} /> {error}
              </div>
            )}
            <div className="profile-form-card__footer">
              {saved && (
                <span className="save-feedback" role="status">
                  <Icon name="check" size={15} /> Changes saved for this session
                </span>
              )}
              <button className="button button--primary" type="submit">
                Save changes
              </button>
            </div>
          </form>

          <section className="settings-card">
            <div className="profile-section-heading">
              <div>
                <span className="eyebrow">PREFERENCES</span>
                <h2>Account settings</h2>
              </div>
              <span className="profile-edit-icon">
                <Icon name="sparkles" size={18} />
              </span>
            </div>
            <label className="setting-toggle">
              <span>
                <strong>Library updates</strong>
                <small>Receive due date reminders and collection news.</small>
              </span>
              <input
                checked={emailUpdates}
                onChange={(event) => setEmailUpdates(event.target.checked)}
                type="checkbox"
              />
            </label>
            <div className="settings-signout">
              <span>
                <strong>Sign out of this device</strong>
                <small>You can sign back in any time with your member account.</small>
              </span>
              <button
                className="button button--outline"
                onClick={handleSignOut}
                type="button"
              >
                <Icon name="logout" size={16} /> Log out
              </button>
            </div>
          </section>
        </div>
      </section>
    </div>
  );
}

export default MyProfile;
