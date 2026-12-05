import { useEffect, useState } from "react";
import {
  ArrowRight,
  Eye,
  EyeOff,
  CheckCircle2,
  BriefcaseBusiness,
  Code2,
  Target,
  Sparkles,
} from "lucide-react";

import BrandLogo from "./components/BrandLogo";
import api from "./services/api";
import "./App.css";

function App() {
  const [isSignup, setIsSignup] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);

  // Restore and verify an existing login session when the app opens.
  useEffect(() => {
    const verifySession = async () => {
      const token = localStorage.getItem("projectmatch_token");

      if (!token) {
        setCheckingSession(false);
        return;
      }

      try {
        const response = await api.get("/api/auth/me");
        setUser(response.data.user);
      } catch (err) {
        localStorage.removeItem("projectmatch_token");
        setUser(null);
      } finally {
        setCheckingSession(false);
      }
    };

    verifySession();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!form.email.trim() || !form.password) {
      setError("Please enter your email address and password.");
      return;
    }

    if (isSignup && form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      const endpoint = isSignup
        ? "/api/auth/register"
        : "/api/auth/login";

      const response = await api.post(endpoint, {
        email: form.email.trim(),
        password: form.password,
      });

      const { access_token, user: authenticatedUser } = response.data;

      if (!access_token || !authenticatedUser) {
        throw new Error("The server returned an incomplete authentication response.");
      }

      localStorage.setItem("projectmatch_token", access_token);
      setUser(authenticatedUser);
      setForm({ email: "", password: "" });
      setSuccess(isSignup ? "Your account was created successfully." : "Login successful.");
    } catch (err) {
      const detail = err.response?.data?.detail;
      const message = Array.isArray(detail)
        ? detail.map((item) => item.msg).join(", ")
        : detail;

      setError(
        message ||
        err.message ||
        "Unable to connect to the server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const switchPage = () => {
    setIsSignup(!isSignup);
    setError("");
    setSuccess("");
    setShowPassword(false);
    setForm({ email: "", password: "" });
  };

  const handleLogout = () => {
    localStorage.removeItem("projectmatch_token");
    setUser(null);
    setIsSignup(false);
    setError("");
    setSuccess("");
    setForm({ email: "", password: "" });
  };

  if (checkingSession) {
    return (
      <main className="auth-loading-screen">
        <div className="auth-loading-spinner" />
        <p>Checking your session...</p>
      </main>
    );
  }

  // Temporary authenticated landing screen. The full dashboard will be built
  // in the next frontend phase.
  if (user) {
    return (
      <main className="authenticated-screen">
        <section className="authenticated-card">
          <BrandLogo />
          <div className="authenticated-icon">
            <CheckCircle2 size={30} />
          </div>
          <p className="authenticated-eyebrow">AUTHENTICATION SUCCESSFUL</p>
          <h1>Welcome to ProjectMatch AI!</h1>
          <p className="authenticated-description">
            You are signed in as <strong>{user.email}</strong>.
            Your account is connected to the ProjectMatch AI backend.
          </p>
          <div className="authenticated-status">
            <CheckCircle2 size={18} />
            <span>Your session is active and verified.</span>
          </div>
          <button className="primary-button authenticated-logout" onClick={handleLogout}>
            Log out
          </button>
          <p className="authenticated-note">
            Your full ProjectMatch AI dashboard will be implemented in the next step.
          </p>
        </section>
      </main>
    );
  }

  return (
    <main className="auth-page">
      {/* LEFT: AUTHENTICATION FORM */}
      <section className="auth-left">
        <header className="auth-header">
          <BrandLogo />
          <span className="header-caption">
            Intelligent project matching
          </span>
        </header>

        <div className="auth-content">
          <div className="auth-heading">
            <div className="welcome-icon">
              <Sparkles size={19} />
            </div>

            <h1>
              {isSignup ? "Create your account" : "Welcome back!"}
            </h1>

            <p>
              {isSignup
                ? "Create your account with your email address and password."
                : "Sign in to discover how your projects match your next opportunity."}
            </p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="email">Email address</label>
              <input
                id="email"
                type="email"
                name="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />
            </div>

            <div className="form-group">
              <div className="label-row">
                <label htmlFor="password">Password</label>
                {!isSignup && (
                  <button
                    type="button"
                    className="text-link"
                    onClick={() =>
                      setError("Password recovery will be implemented later.")
                    }
                  >
                    Forgot password?
                  </button>
                )}
              </div>

              <div className="password-wrapper">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={handleChange}
                  autoComplete={isSignup ? "new-password" : "current-password"}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            {!isSignup && (
              <label className="remember-row">
                <input type="checkbox" />
                <span>Remember me</span>
              </label>
            )}

            {error && (
              <div className="form-message" role="alert">
                {error}
              </div>
            )}

            <button type="submit" className="primary-button" disabled={loading}>
              {loading
                ? (isSignup ? "Creating account..." : "Signing in...")
                : (isSignup ? "Create account" : "Sign in")}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          {/* Social sign-up options appear ONLY on the Create Account page.
              These are presentation-only until Google/Apple OAuth is configured. */}
          {isSignup && (
            <div className="social-auth-section">
              <div className="social-auth-divider">
                <span />
                <p>Or sign up with</p>
                <span />
              </div>

              <div className="social-auth-buttons">
                <button
                  type="button"
                  className="social-auth-button"
                  aria-label="Sign up with Google (not configured yet)"
                  onClick={() =>
                    setError("Google sign-up will be available after OAuth is configured.")
                  }
                >
                  <svg
                    className="social-brand-icon google-icon"
                    viewBox="0 0 48 48"
                    aria-hidden="true"
                  >
                    <path
                      fill="#EA4335"
                      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
                    />
                    <path
                      fill="#4285F4"
                      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.25 5.48-4.72 7.18l7.62 5.91c4.45-4.1 7.14-10.13 7.14-17.56Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.88.93 7.54 2.56 10.78l7.97-6.19Z"
                    />
                    <path
                      fill="#34A853"
                      d="M24 48c6.48 0 11.93-2.13 15.9-5.89l-7.62-5.91c-2.12 1.43-4.84 2.28-8.28 2.28-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"
                    />
                  </svg>
                  Google
                </button>

                <button
                  type="button"
                  className="social-auth-button"
                  aria-label="Sign up with Apple (not configured yet)"
                  onClick={() =>
                    setError("Apple sign-up will be available after authentication is configured.")
                  }
                >
                  <svg
                    className="social-brand-icon apple-icon"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      fill="currentColor"
                      d="M16.37 12.17c.02 2.15 1.89 2.87 1.91 2.88-.02.05-.3 1.04-.99 2.06-.6.89-1.22 1.77-2.2 1.79-.96.02-1.27-.58-2.37-.58s-1.45.56-2.36.6c-.95.04-1.67-.96-2.27-1.85-1.23-1.78-2.17-5.03-.91-7.22.63-1.09 1.75-1.78 2.96-1.8.92-.02 1.79.63 2.36.63.57 0 1.64-.78 2.77-.67.47.02 1.79.19 2.64 1.43-.07.04-1.58.92-1.56 2.73ZM14.55 5.94c.49-.59.82-1.4.73-2.21-.71.03-1.57.47-2.08 1.06-.46.53-.86 1.35-.75 2.14.79.06 1.6-.4 2.1-.99Z"
                    />
                  </svg>
                  Apple
                </button>
              </div>
            </div>
          )}

          <div className="auth-switch">
            {isSignup
              ? "Already have an account?"
              : "Don't have an account?"}

            <button type="button" onClick={switchPage}>
              {isSignup ? "Sign in" : "Create account"}
            </button>
          </div>
        </div>

        <footer className="auth-footer">
          <span>© 2026 ProjectMatch AI</span>
          <span>Built for smarter opportunities.</span>
        </footer>
      </section>

      {/* RIGHT: BRAND VISUAL */}
      <section className="auth-right">
        <div className="visual-decoration decoration-one" />
        <div className="visual-decoration decoration-two" />

        <div className="visual-content">
          <div className="visual-label">
            <Sparkles size={15} />
            YOUR PROJECTS. YOUR NEXT OPPORTUNITY.
          </div>

          <h2>
            Turn your projects
            <br />
            into <span>opportunities.</span>
          </h2>

          <p className="visual-description">
            Discover which projects best demonstrate your skills. Analyze job
            descriptions and make your portfolio work smarter.
          </p>

          <div className="visual-card">
            <div className="visual-card-header">
              <div>
                <span className="mini-label">PROJECT ANALYSIS</span>
                <h3>Opportunity overview</h3>
              </div>

              <div className="visual-card-icon">
                <Target size={21} />
              </div>
            </div>

            <div className="visual-divider" />

            <div className="visual-item">
              <div className="visual-item-icon blue">
                <BriefcaseBusiness size={19} />
              </div>
              <div className="visual-item-text">
                <strong>Job requirements</strong>
                <span>Skills and technologies identified</span>
              </div>
              <CheckCircle2 className="success-icon" size={19} />
            </div>

            <div className="visual-item">
              <div className="visual-item-icon purple">
                <Code2 size={19} />
              </div>
              <div className="visual-item-text">
                <strong>Project portfolio</strong>
                <span>Projects evaluated against requirements</span>
              </div>
              <CheckCircle2 className="success-icon" size={19} />
            </div>

            <div className="visual-item">
              <div className="visual-item-icon gradient">
                <Target size={19} />
              </div>
              <div className="visual-item-text">
                <strong>Smart recommendations</strong>
                <span>Relevant projects and skill gaps</span>
              </div>
              <Sparkles className="success-icon" size={19} />
            </div>
          </div>

          <div className="visual-bottom">
            <div className="avatar-stack">
              <span>P</span>
              <span>M</span>
              <span>A</span>
            </div>
            <p>A smarter way to present your developer portfolio.</p>
          </div>
        </div>
      </section>
    </main>
  );
}

export default App;
