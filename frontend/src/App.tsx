import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useAuth } from "./auth/AuthProvider";
import { AppLayout } from "./components/AppLayout";
import { ServicesProvider } from "./components/ServicesProvider";
import { ToastProvider } from "./components/Toast";
import { comingSoonRoutes } from "./navigation";
import { AuditLogsPage } from "./pages/AuditLogsPage";
import { ComingSoonPage } from "./pages/ComingSoonPage";
import { DashboardPage } from "./pages/DashboardPage";
import { LoginPage } from "./pages/LoginPage";
import { PrescriptionAddPage } from "./pages/PrescriptionAddPage";
import { PrescriptionDetailPage } from "./pages/PrescriptionDetailPage";
import { PrescriptionListPage } from "./pages/PrescriptionListPage";

function ProtectedLayout() {
  const { user, ready } = useAuth();
  const location = useLocation();
  if (!ready) return <p className="fc-boot">Loading FraserCare…</p>;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return <AppLayout />;
}

export function App() {
  return (
    <ServicesProvider>
      <ToastProvider>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route element={<ProtectedLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="prescriptions" element={<PrescriptionListPage />} />
            <Route path="prescriptions/new" element={<PrescriptionAddPage />} />
            <Route path="prescriptions/:id" element={<PrescriptionDetailPage />} />
            <Route path="audit-logs" element={<AuditLogsPage />} />
            {comingSoonRoutes.map((route) => (
              <Route key={route.path} path={route.path.slice(1)} element={<ComingSoonPage />} />
            ))}
            <Route path="*" element={<ComingSoonPage title="Page not found" description="That address is not in FraserCare PMS." />} />
          </Route>
        </Routes>
      </ToastProvider>
    </ServicesProvider>
  );
}
