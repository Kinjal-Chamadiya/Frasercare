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
import { LocationFormPage } from "./pages/LocationFormPage";
import { LocationListPage } from "./pages/LocationListPage";
import { PharmacySetupPage } from "./pages/PharmacySetupPage";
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
            <Route path="settings" element={<Navigate to="/settings/pharmacy" replace />} />
            <Route path="settings/pharmacy" element={<PharmacySetupPage />} />
            <Route path="settings/locations" element={<LocationListPage />} />
            <Route path="settings/locations/new" element={<LocationFormPage />} />
            <Route path="settings/locations/:id" element={<LocationFormPage />} />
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
