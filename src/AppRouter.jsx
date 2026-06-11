import { Navigate, Route, Routes } from "react-router-dom";
import App from "./App";
import { useAuth } from "./context/AuthContext";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";

function ProtectedRoute() {
  const { user, loading } = useAuth();
  if (loading) return <div className="route-loader">Loading your workspace...</div>;
  return user ? <App /> : <Navigate to="/login" replace />;
}

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/app" element={<ProtectedRoute />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
