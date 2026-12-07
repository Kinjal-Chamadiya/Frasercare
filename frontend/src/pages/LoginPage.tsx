import { ArrowRight, Eye, EyeOff, HelpCircle, Lock, Mail } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { msalStartupError } from "../auth/msal";
import { LoginArt, MicrosoftMark } from "../components/illustrations";
import { isEmail } from "../domain/pharmacy";

const DEMO_EMAIL = "admin";
const DEMO_PASSWORD = "admin";
const RESET_MESSAGE = "Password reset is not configured. Ask your FraserCare administrator for access.";
const SUPPORT_MESSAGE = "A support contact is not configured for this workspace.";

interface FieldErrors {
  email?: string;
  password?: string;
}

function validateCredentials(email: string, password: string): FieldErrors {
  const errors: FieldErrors = {};
  const id = email.trim();
  if (!id) errors.email = "Enter your email address.";
  else if (id !== DEMO_EMAIL && !isEmail(id)) errors.email = "Enter a valid email address.";
  if (!password) errors.password = "Enter your password.";
  return errors;
}

export function LoginPage() {
  const { user, entraConfigured, signInWithMicrosoft, signInDemo } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [notice, setNotice] = useState<string | null>(msalStartupError);
  const [microsoftBusy, setMicrosoftBusy] = useState(false);

  useEffect(() => {
    document.title = "Sign in · FraserCare PMS";
  }, []);

  if (user) return <Navigate to="/" replace />;

  const destination =
    (location.state as { from?: { pathname?: string } } | null)?.from?.pathname &&
    (location.state as { from?: { pathname?: string } }).from?.pathname !== "/login"
      ? (location.state as { from: { pathname: string } }).from.pathname
      : "/";

  function onPasswordSignIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateCredentials(email, password);
    setFieldErrors(nextErrors);
    if (nextErrors.email || nextErrors.password) {
      setNotice(null);
      return;
    }
    if (email.trim() === DEMO_EMAIL && password === DEMO_PASSWORD) {
      if (entraConfigured) {
        setNotice("Microsoft Entra ID is configured. Use Sign in with Microsoft.");
        return;
      }
      signInDemo();
      navigate(destination, { replace: true });
      return;
    }
    setNotice("Incorrect email or password.");
  }

  return (
    <main className="fc-login">
      <div className="fc-login-shape fc-login-shape-a" />
      <div className="fc-login-shape fc-login-shape-b" />
      <div className="fc-login-shape fc-login-shape-c" />
      <div className="fc-login-shape fc-login-shape-d" />
      <svg className="fc-login-plus" viewBox="0 0 48 48" aria-hidden="true">
        <path d="M20 4h8v16h16v8H28v16h-8V28H4v-8h16V4z" fill="currentColor" />
      </svg>
      <section className="fc-login-card">
        <header className="fc-login-head">
          <img className="fc-login-logo" src="/frasercare-logo.png" alt="FraserCare" />
          <h1>Welcome to FraserCare</h1>
          <p className="fc-login-kicker">Pharmacy Management System</p>
        </header>
        <div className="fc-login-split">
          <div className="fc-login-aside">
            <LoginArt className="fc-login-art" />
            <p className="fc-login-tagline">
              Better Care.
              <br />
              A Healthier Tomorrow.
            </p>
          </div>
          <form className="fc-login-form" noValidate onSubmit={onPasswordSignIn}>
            <button
              type="button"
              className="fc-ms-btn"
              disabled={!entraConfigured || microsoftBusy}
              onClick={() => {
                setNotice(null);
                setMicrosoftBusy(true);
                void signInWithMicrosoft()
                  .catch((reason: unknown) => {
                    setMicrosoftBusy(false);
                    setNotice(reason instanceof Error ? reason.message : "Microsoft sign-in failed.");
                  });
              }}
            >
              <MicrosoftMark />
              <span>{microsoftBusy ? "Signing in…" : "Sign in with Microsoft"}</span>
              <ArrowRight size={16} aria-hidden="true" />
            </button>
            {!entraConfigured ? (
              <p className="fc-login-note">Microsoft Entra ID is not configured.</p>
            ) : null}
            <div className="fc-login-or" role="separator">
              OR
            </div>
            <div className="fc-login-field">
              <label htmlFor="login-email">
                <Mail size={15} aria-hidden="true" /> Email Address
              </label>
              <div className={`fc-login-control ${fieldErrors.email ? "is-invalid" : ""}`}>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="username"
                  placeholder="Enter your email address"
                  value={email}
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={fieldErrors.email ? "login-email-error" : undefined}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </div>
              {fieldErrors.email ? (
                <p id="login-email-error" className="fc-login-error" role="alert">
                  {fieldErrors.email}
                </p>
              ) : null}
            </div>
            <div className="fc-login-field">
              <label htmlFor="login-password">
                <Lock size={15} aria-hidden="true" /> Password
              </label>
              <div className={`fc-login-control ${fieldErrors.password ? "is-invalid" : ""}`}>
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={fieldErrors.password ? "login-password-error" : undefined}
                  onChange={(event) => setPassword(event.target.value)}
                />
                <button
                  type="button"
                  className="fc-login-reveal"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword((current) => !current)}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {fieldErrors.password ? (
                <p id="login-password-error" className="fc-login-error" role="alert">
                  {fieldErrors.password}
                </p>
              ) : null}
            </div>
            <button type="button" className="fc-login-forgot" onClick={() => setNotice(RESET_MESSAGE)}>
              Forgot Password
            </button>
            <button type="submit" className="fc-login-submit">
              Sign In
              <ArrowRight size={16} aria-hidden="true" />
            </button>
            {notice ? (
              <p className="fc-login-error" role="alert">
                {notice}
              </p>
            ) : null}
            <p className="fc-login-help">
              <HelpCircle size={14} aria-hidden="true" />
              Need help?{" "}
              <button type="button" onClick={() => setNotice(SUPPORT_MESSAGE)}>
                Contact Support
              </button>
            </p>
            {!entraConfigured ? (
              <p className="fc-login-demo">
                <button
                  type="button"
                  onClick={() => {
                    signInDemo();
                    navigate(destination, { replace: true });
                  }}
                >
                  Continue with demo session
                </button>
              </p>
            ) : null}
          </form>
        </div>
      </section>
    </main>
  );
}
