import type { PropsWithChildren } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../features/auth/auth-context.tsx";

export function ProtectedRoute({ children }: PropsWithChildren) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}
