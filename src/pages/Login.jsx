import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useLibrary } from "../context/useLibrary";
import { useAdmin } from "../context/useAdmin";
import Icon from "../components/Icon";

function Login() {
  const { user, signIn, signOut } = useLibrary();
  const { admin, signInAdmin, signOutAdmin } = useAdmin();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (admin && !user) return <Navigate to="/admin" replace />;
  if (user && !admin) return <Navigate to="/dashboard" replace />;

  function submit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    window.setTimeout(() => {
      const memberResult = signIn(email, password, remember);
      setLoading(false);
      if (memberResult.ok) {
        signOutAdmin();
        navigate("/dashboard", { replace: true });
        return;
      }

      const adminResult = signInAdmin(email, password, remember);
      if (adminResult.ok) {
        signOut();
        navigate("/admin", { replace: true });
        return;
      }

      setError("We couldn't verify those credentials. Check your email and password, then try again.");
    }, 350);
  }

  function fillDemoAccount(role) {
    const credentials = role === "admin"
      ? { email: "admin@president.ac.id", password: "AuroraAdmin2026" }
      : { email: "raka@president.ac.id", password: "Library2026" };
    setEmail(credentials.email);
    setPassword(credentials.password);
    setError("");
  }

  return (
    <main className="auth-page">
      <section className="auth-story">
        <Link className="auth-brand" to="/login">
          <span className="brand__mark">
            <Icon name="books" size={20} />
          </span>
          <span>
            <strong>President</strong>
            <small>UNIVERSITY LIBRARY</small>
          </span>
        </Link>
        <div className="auth-story__copy">
          <span className="eyebrow eyebrow--light">A quieter kind of discovery</span>
          <h1>
            A little more
            <br />
            room to <em>think.</em>
          </h1>
          <p>
            Find your next perspective, keep track of what you borrow, and make
            space for the ideas that stay with you.
          </p>
          <div className="auth-note">
            <span className="auth-note__icon">
              <Icon name="sparkles" size={18} />
            </span>
            <span>
              <strong>Thoughtfully curated</strong>
              <small>Good reads for curious minds.</small>
            </span>
          </div>
        </div>
        <div aria-hidden="true" className="auth-art">
          <div className="aurora-arc aurora-arc--one" />
          <div className="aurora-arc aurora-arc--two" />
          <span className="art-book art-book--one" />
          <span className="art-book art-book--two" />
          <span className="art-book art-book--three" />
          <span className="art-orb art-orb--one" />
          <span className="art-orb art-orb--two" />
        </div>
        <div className="auth-story__footer">
          <span>President University</span>
          <span>Est. 2001</span>
        </div>
      </section>
      <section className="auth-main">
        <div className="auth-card">
          <div className="auth-card__topline">
            <span className="eyebrow">LIBRARY PORTAL</span>
            <span className="secure-label">
              <span /> Secure sign in
            </span>
          </div>
          <h2>Welcome back</h2>
          <p className="auth-subtitle">
            Sign in to your library account to continue.
          </p>
          {error && (
            <div className="form-alert form-alert--error" role="alert">
              <Icon name="close" size={16} />
              {error}
            </div>
          )}
          <form className="auth-form" onSubmit={submit}>
            <label className="field">
              <span>Email address</span>
              <span className="field__input-wrap">
                <Icon name="user" size={17} />
                <input
                  autoComplete="email"
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@president.ac.id"
                  required
                  type="email"
                  value={email}
                />
              </span>
            </label>
            <label className="field">
              <span>Password</span>
              <span className="field__input-wrap">
                <Icon name="books" size={17} />
                <input
                  autoComplete="current-password"
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  required
                  type={showPassword ? "text" : "password"}
                  value={password}
                />
                <button
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="password-toggle"
                  onClick={() => setShowPassword((visible) => !visible)}
                  type="button"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </span>
            </label>
            <div className="auth-form__options">
              <label className="check-label">
                <input
                  checked={remember}
                  onChange={(event) => setRemember(event.target.checked)}
                  type="checkbox"
                />
                <span>Remember me</span>
              </label>
              <span className="text-link-muted">Need help signing in?</span>
            </div>
            <button className="button button--primary button--wide" disabled={loading}>
              {loading ? (
                <>
                  <span className="spinner" /> Signing in…
                </>
              ) : (
                <>
                  Sign in <Icon name="chevron" size={16} />
                </>
              )}
            </button>
          </form>
          <div className="auth-divider">
            <span>NEW TO PRESIDENT UNIVERSITY?</span>
          </div>
          <Link className="button button--outline button--wide" to="/register">
            Create a member account
          </Link>
          <div className="demo-access-list">
            <button className="demo-access" onClick={() => fillDemoAccount("member")} type="button">
              <Icon name="sparkles" size={15} /> Demo member
            </button>
            <button className="demo-access" onClick={() => fillDemoAccount("admin")} type="button">
              <Icon name="sparkles" size={15} /> Demo administrator
            </button>
          </div>
          <p className="demo-credentials">
            <span>Member: raka@president.ac.id · Library2026</span>
            <span>Admin: admin@president.ac.id · AuroraAdmin2026</span>
          </p>
        </div>
        <footer className="auth-main__footer">
          <span>© 2026 President University Library</span>
          <a href="mailto:library@president.ac.id">Contact support</a>
        </footer>
      </section>
    </main>
  );
}

export default Login;
