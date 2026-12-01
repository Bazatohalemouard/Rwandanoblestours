import { Navigate, useLocation } from "react-router-dom";
import { Loader } from "./components/Loader";
import { useAdminAuth } from "./useAdminAuth";

export function AdminGate({ children }) {
  const { admin, loading } = useAdminAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-cream">
        <Loader full label="Checking your session…" />
      </div>
    );
  }

  if (!admin) {
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  return children;
}
