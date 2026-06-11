import { ArrowLeft, Eye, EyeOff, LockKeyhole } from "lucide-react";
import { useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const [params] = useSearchParams();
  const [mode, setMode] = useState(params.get("mode") === "signup" ? "signup" : "login");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const { user, signIn, signUp, configured } = useAuth();

  if (user) return <Navigate to="/app" replace />;

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    const form = new FormData(event.currentTarget);
    const email = form.get("email");
    const password = form.get("password");
    const result = mode === "signup"
      ? await signUp(email, password, form.get("name"))
      : await signIn(email, password);
    setBusy(false);
    if (result.error) setMessage(result.error.message);
    else if (result.needsConfirmation) setMessage("Check your email to confirm your account, then log in.");
  }

  return (
    <div className="auth-page">
      <section className="auth-art">
        <Link className="marketing-brand light" to="/"><span>P</span><strong>Peso</strong></Link>
        <div>
          <span className="eyebrow">A calmer money routine</span>
          <h1>Make your plan visible. Keep your future funded.</h1>
          <p>Track the details without losing sight of what you’re building toward.</p>
        </div>
        <small><LockKeyhole size={15} /> Secure, account-specific financial records</small>
      </section>
      <section className="auth-form-side">
        <Link className="back-link" to="/"><ArrowLeft size={16} /> Back home</Link>
        <div className="auth-card">
          <span className="eyebrow">{mode === "signup" ? "Create your workspace" : "Welcome back"}</span>
          <h2>{mode === "signup" ? "Start tracking your money" : "Log in to Peso"}</h2>
          <p>{mode === "signup" ? "One account for your budgets, payables, and savings." : "Your financial dashboard is waiting."}</p>
          {!configured && <div className="demo-banner">Demo mode is active. Any email and password will open the local dashboard.</div>}
          <form className="auth-form" onSubmit={submit}>
            {mode === "signup" && <label>Full name<input name="name" required placeholder="Lord Arcamo" /></label>}
            <label>Email address<input name="email" type="email" required placeholder="you@example.com" /></label>
            <label>Password<div className="password-field"><input name="password" type={showPassword ? "text" : "password"} minLength="6" required placeholder="At least 6 characters" /><button type="button" onClick={() => setShowPassword((current) => !current)}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div></label>
            {message && <div className="auth-message">{message}</div>}
            <button className="primary-button auth-submit" disabled={busy}>{busy ? "Please wait..." : mode === "signup" ? "Create account" : "Log in"}</button>
          </form>
          <p className="auth-switch">{mode === "signup" ? "Already have an account?" : "New to Peso?"} <button onClick={() => { setMode(mode === "signup" ? "login" : "signup"); setMessage(""); }}>{mode === "signup" ? "Log in" : "Create one"}</button></p>
        </div>
      </section>
    </div>
  );
}
