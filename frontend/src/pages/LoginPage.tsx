import { useEffect, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthProvider";
import { msalStartupError } from "../auth/msal";
import { MicrosoftMark, PrescriptionArt } from "../components/illustrations";
import { Button } from "../components/Button";

export function LoginPage() {
  const { user, entraConfigured, signInWithMicrosoft, signInDemo } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState<string | null>(msalStartupError);

  useEffect(() => {
    document.title = "Sign in · FraserCare PMS";
  }, []);

  if (user) return <Navigate to="/" replace />;

  const destination =
    (location.state as { from?: { pathname?: string } } | null)?.from?.pathname &&
    (location.state as { from?: { pathname?: string } }).from?.pathname !== "/login"
      ? (location.state as { from: { pathname: string } }).from.pathname
      : "/";

  return (
    <main className="fc-login">
      <section className="fc-card fc-login-card">
        <img src="/frasercare-logo.png" alt="FraserCare" />
        <h1>Welcome to FraserCare</h1>
        <p className="fc-lead">Pharmacy Management System</p>
        <button
          type="button"
          className="fc-ms-btn"
          disabled={!entraConfigured}
          onClick={() => {
            setError(null);
            void signInWithMicrosoft().catch((reason: unknown) => {
              setError(reason instanceof Error ? reason.message : "Microsoft sign-in failed.");
            });
          }}
        >
          <MicrosoftMark />
          Sign in with Microsoft
        </button>
        {!entraConfigured ? (
          <>
            <p className="fc-login-note">
              Microsoft Entra ID is not configured. Add the client id and authority in the environment file to enable
              this button.
            </p>
            <Button
              variant="primary"
              onClick={() => {
                signInDemo();
                navigate(destination, { replace: true });
              }}
            >
              Continue with demo session
            </Button>
          </>
        ) : (
          <p className="fc-login-note">Authorized staff sign in with their Microsoft Entra ID account.</p>
        )}
        {error ? <p className="fc-login-error">{error}</p> : null}
        <PrescriptionArt className="fc-login-art" />
      </section>
    </main>
  );
}
