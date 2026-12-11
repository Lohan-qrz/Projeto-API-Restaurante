import { Navigate } from "react-router-dom";
import { useAuth } from "./useAuth";
import AppShell from "./AppShell";
import { homeForRole } from "./roleHome";

export default function ProtectedRoute({ children, roles }) {
  const { user, token } = useAuth();
  if (!token || !user) return <Navigate to="/" replace />;
  if (roles && !roles.includes(user.funcao))
    return <Navigate to={homeForRole(user.funcao)} replace />;
  return <AppShell>{children}</AppShell>;
}
