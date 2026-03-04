import { useAuth } from "./useAuth";

export function usePermission(permission: string): boolean {
  const { can } = useAuth();
  return can(permission);
}
