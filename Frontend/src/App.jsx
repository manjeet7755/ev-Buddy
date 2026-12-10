import { Routes, Route, Navigate } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ProtectedRoute from "./components/common/ProtectedRoute";
import DashboardLayout from "./components/dashboard/DashboardLayout";
import DashboardOverview from "./pages/DashboardOverview";
import ExploreChargersPage from "./pages/ExploreChargersPage";
import GaragePage from "./pages/GaragePage";
import BookingsPage from "./pages/BookingsPage";
import WalletPage from "./pages/WalletPage";
import ProviderOverview from "./pages/ProviderOverview";
import AddChargerPage from "./pages/AddChargerPage";
import ProfileSettingsPage from "./pages/ProfileSettingsPage";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardOverview />} />
        <Route path="explore" element={<ExploreChargersPage />} />
        <Route path="garage" element={<GaragePage />} />
        <Route path="bookings" element={<BookingsPage />} />
        <Route path="wallet" element={<WalletPage />} />
        <Route path="profile" element={<ProfileSettingsPage />} />

        <Route
          path="provider"
          element={
            <ProtectedRoute requireProvider>
              <ProviderOverview />
            </ProtectedRoute>
          }
        />
        <Route
          path="provider/add-charger"
          element={
            <ProtectedRoute requireProvider>
              <AddChargerPage />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}