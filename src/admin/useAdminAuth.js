import { useContext } from "react";
import { AdminAuthContext } from "./auth-context";

export function useAdminAuth() {
  return useContext(AdminAuthContext);
}
