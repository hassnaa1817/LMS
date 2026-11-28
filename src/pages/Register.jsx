import { useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { useLibrary } from "../context/useLibrary";
import Icon from "../components/Icon";

function Register() {
  const { user, registerAccount } = useLibrary();
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [created, setCreated] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
    setError("");
  }

  async function submit(event) {
    event.preventDefault();
    if (form.password.length < 8) {
      setError("Choose a password with at least 8 characters.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Your passwords do not match. Please try again.");
      return;
    }
    const result = await registerAccount(form);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setCreated(true);
  }

  return (
    <main className="auth-page auth-page--register">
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
          <span className="eyebrow eyebrow--light">Your membership starts here</span>
          <h1>
            Make space
            <br />
            for <em>curiosity.</em>
          </h1>
          <p>
            Join a community of readers, researchers, and lifelong learners at
            President University.
          </p>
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
            <span className="eyebrow">PRESIDENT UNIVERSITY LIBRARY</span>
            <span className="secure-label">
              <span /> Free membership
            </span>
          </div>
          {created ? (
            <div className="register-success" role="status">
              <span className="success-orb">
                <Icon name="check" size={25} />
              </span>
              <h2>You’re on the list.</h2>
              <p>
                Your member registration for <strong>{form.email}</strong> was submitted.
                If email confirmation is enabled, confirm your address before signing in.
              </p>
              <Link className="button button--primary button--wide" to="/login">
                Continue to sign in <Icon name="chevron" size={16} />
              </Link>
            </div>
          ) : (
            <>
              <h2>Create your account</h2>
              <p className="auth-subtitle">
                A library card, and a whole world of ideas.
              </p>
              {error && (
                <div className="form-alert form-alert--error" role="alert">
                  <Icon name="close" size={16} />
                  {error}
                </div>
              )}
              <form className="auth-form auth-form--register" onSubmit={submit}>
                <label className="field">
                  <span>Full name</span>
                  <span className="field__input-wrap">
                    <Icon name="user" size={17} />
                    <input
                      autoComplete="name"
                      name="fullName"
                      onChange={updateField}
                      placeholder="Your full name"
                      required
                      value={form.fullName}
                    />
                  </span>
                </label>
                <label className="field">
                  <span>University email</span>
                  <span className="field__input-wrap">
                    <Icon name="books" size={17} />
                    <input
                      autoComplete="email"
                      name="email"
                      onChange={updateField}
                      placeholder="you@president.ac.id"
                      required
                      type="email"
                      value={form.email}
                    />
                  </span>
                </label>
                <label className="field">
                  <span>Password</span>
                  <span className="field__input-wrap">
                    <Icon name="books" size={17} />
                    <input
                      autoComplete="new-password"
                      minLength={8}
                      name="password"
                      onChange={updateField}
                      placeholder="At least 8 characters"
                      required
                      type="password"
                      value={form.password}
                    />
                  </span>
                </label>
                <label className="field">
                  <span>Confirm password</span>
                  <span className="field__input-wrap">
                    <Icon name="books" size={17} />
                    <input
                      autoComplete="new-password"
                      name="confirmPassword"
                      onChange={updateField}
                      placeholder="Enter your password again"
                      required
                      type="password"
                      value={form.confirmPassword}
                    />
                  </span>
                </label>
                <button className="button button--primary button--wide" type="submit">
                  Create account <Icon name="chevron" size={16} />
                </button>
              </form>
              <p className="auth-switch">
                Already a member? <Link to="/login">Sign in</Link>
              </p>
            </>
          )}
        </div>
        <footer className="auth-main__footer">
          <span>© 2026 President University Library</span>
          <a href="mailto:library@president.ac.id">Contact support</a>
        </footer>
      </section>
    </main>
  );
}

export default Register;
