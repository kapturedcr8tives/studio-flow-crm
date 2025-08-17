import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/lib/use-auth";
import type { Role } from "@/lib/auth-context";

export function ProtectedRoute() {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Outlet />;
}

export function RoleRoute({ allow }: { allow: Role[] }) {
  const { hasRole } = useAuth();
  const ok = allow.some((r) => hasRole(r));
  if (!ok) return <Navigate to="/" replace />;
  return <Outlet />;
}
