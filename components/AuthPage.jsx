"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getSignInDestination } from "../lib/user-roles";
import { api } from "../lib/api";
import { authClient } from "../lib/auth-client";
import { useDemoAuth } from "./DemoAuthProvider";
import PublicPageFrame from "./PublicPageFrame";

export default function AuthPage({ mode }) {
  const isSignUp = mode === "sign-up";
  const router = useRouter();
  const { login, register, user, ready } = useDemoAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "customer", image: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [googleEnabled, setGoogleEnabled] = useState(false);

  useEffect(() => {
    let active = true;
    if (new URLSearchParams(window.location.search).has("error")) {
      setError("Google sign-in did not finish. Please try again.");
    }
    api("/api/auth/providers")
      .then(({ google }) => {
        if (active) setGoogleEnabled(google);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isSignUp && ready && user) {
      const requestedPath = new URLSearchParams(window.location.search).get("next");
      router.replace(getSignInDestination(user.role, requestedPath));
    }
  }, [isSignUp, ready, router, user]);

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;
    setError("");
    setSubmitting(true);
    try {
      const authenticatedUser = isSignUp
        ? await register({ name: form.name, email: form.email, password: form.password, role: form.role })
        : await login(form.email, form.password);
      const requestedPath = new URLSearchParams(window.location.search).get("next");
      router.push(getSignInDestination(authenticatedUser.role, requestedPath));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogleSignIn() {
    if (submitting) return;
    setError("");
    setSubmitting(true);
    try {
      window.localStorage.removeItem("pizzahub-token");
      window.localStorage.removeItem("pizzahub-demo-role");
      window.localStorage.removeItem("pizzahub-auth-mode");
      const requestedPath = new URLSearchParams(window.location.search).get("next");
      const callbackURL = new URL(requestedPath ? "/sign-in" : "/", window.location.origin);
      if (requestedPath) callbackURL.searchParams.set("next", requestedPath);
      const result = await authClient.signIn.social({
        provider: "google",
        callbackURL: callbackURL.toString(),
        errorCallbackURL: new URL("/sign-in", window.location.origin).toString(),
      });
      if (result.error) throw new Error(result.error.message);
    } catch (requestError) {
      setError(requestError.message);
      setSubmitting(false);
    }
  }

  function updateForm(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  return (
    <PublicPageFrame>
      <section className="auth-layout">
        <div className="auth-story">
          <div className="eyebrow"><span className="eyebrow-dot" /> {isSignUp ? "COME ON IN" : "GOOD TO SEE YOU"}</div>
          <h1>{isSignUp ? <>Good pizza.<br />Good <span>people.</span></> : <>Welcome<br /><span>back.</span></>}</h1>
          <p>{isSignUp ? "Create your PizzaHub account to find local favorites or bring your restaurant to the neighborhood." : "Sign in to pick up where you left off and get back to the good stuff."}</p>
          <div className="auth-note"><span>✳</span><p>{isSignUp ? "Create a customer or restaurant account to get started." : "Sign in with your PizzaHub account to access your dashboard."}</p></div>
        </div>
        <section className="auth-card">
          <div className="auth-card-heading">
            <h2>{isSignUp ? "Create your account" : "Sign in to your account"}</h2>
            <p>{isSignUp ? "Create your PizzaHub account." : "Welcome back to PizzaHub."}</p>
          </div>
          {isSignUp ? (
            <form onSubmit={handleSubmit}>
            <fieldset className="auth-fields">
              <label>Full name<input name="name" value={form.name} onChange={updateForm} autoComplete="name" placeholder="Your name" required /></label>
              <label>Email address<input name="email" value={form.email} onChange={updateForm} autoComplete="email" placeholder="you@example.com" type="email" required /></label>
              <label>Password<input name="password" value={form.password} onChange={updateForm} autoComplete="new-password" placeholder="At least 6 characters" type="password" minLength="6" required /></label>
              <label>Profile image (optional)<input accept="image/*" type="file" /></label>
              <label>Account type
                <select name="role" value={form.role} onChange={updateForm}>
                  <option value="customer">Customer</option>
                  <option value="vendor">Restaurant owner</option>
                </select>
              </label>
              {error && <p className="demo-note" role="alert">{error}</p>}
              <button className="button button-orange auth-submit" type="submit" disabled={submitting}>{submitting ? "Creating account…" : "Create account"} <span>→</span></button>
            </fieldset>
            </form>
          ) : (
            <div className="sign-in-options">
              <form className="auth-fields" onSubmit={handleSubmit}>
                <label>Email address<input name="email" value={form.email} onChange={updateForm} type="email" autoComplete="email" required /></label>
                <label>Password<input name="password" value={form.password} onChange={updateForm} type="password" autoComplete="current-password" required /></label>
                {error && <p className="demo-note" role="alert">{error}</p>}
                <button className="button button-orange auth-submit" type="submit" disabled={submitting}>{submitting ? "Signing in…" : "Sign in"} <span>→</span></button>
              </form>
              {googleEnabled && <button className="button button-dark auth-submit" onClick={handleGoogleSignIn} type="button" disabled={submitting}>Continue with Google</button>}
            </div>
          )}
          <p className="auth-switch">{isSignUp ? "Already have an account?" : "New to PizzaHub?"} <Link href={isSignUp ? "/sign-in" : "/sign-up"}>{isSignUp ? "Sign in" : "Create an account"}</Link></p>
        </section>
      </section>
    </PublicPageFrame>
  );
}
