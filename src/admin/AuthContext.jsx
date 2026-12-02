import { useCallback, useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { api } from "./api";
import { AdminAuthContext } from "./auth-context";

export function AdminAuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const { pathname } = useLocation();
  const inAdminArea = pathname.startsWith("/admin");

  const refresh = useCallback(async () => {
    try {
      const { data } = await api.get("/api/admin/me");
      setAdmin(data?.admin ?? null);
    } catch {
      setAdmin(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!inAdminArea) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
  }, [inAdminArea, refresh]);

  useEffect(() => {
    const handleUnauthorized = () => setAdmin(null);
    window.addEventListener("admin:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("admin:unauthorized", handleUnauthorized);
  }, []);

  const login = useCallback(async (email, password) => {
    const { data } = await api.post("/api/admin/login", { email, password });
    if (!data?.admin) {
      throw new Error("Unexpected response from login endpoint.");
    }
    setAdmin(data.admin);
    return data.admin;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post("/api/admin/logout");
    } finally {
      setAdmin(null);
    }
  }, []);

  const value = useMemo(
    () => ({ admin, loading, login, logout, refresh }),
    [admin, loading, login, logout, refresh]
  );

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}
