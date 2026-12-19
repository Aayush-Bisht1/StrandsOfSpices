import React, { useEffect } from "react";
import { ROUTES, useRouter } from "./RouterContext";

export default function ProtectedRoute({ isAuthenticated, children }) {
  const { navigate } = useRouter();
  useEffect(() => {
    if (!isAuthenticated) navigate(ROUTES.LOGIN, { replace: true });
  }, [isAuthenticated, navigate]);
  if (!isAuthenticated) return null;
  return <>{children}</>;
}