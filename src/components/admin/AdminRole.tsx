import { createContext, useContext } from "react";
import { Eye } from "lucide-react";
import type { AdminRole } from "@/lib/teachers";

/** Who is using the dashboard. Defaults to admin so the existing screens work unchanged. */
const RoleCtx = createContext<AdminRole>("admin");

export const AdminRoleProvider = RoleCtx.Provider;
export const useAdminRole = () => useContext(RoleCtx);
/** True only for the admin. Teachers see the same screens without any buttons that change things. */
export const useCanEdit = () => useContext(RoleCtx) === "admin";

/** Small note shown to teachers where an admin would see buttons. */
export function ViewOnlyNote({ children }: { children?: React.ReactNode }) {
  return (
    <p className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1 text-[12px] text-muted-foreground">
      <Eye className="size-3.5" />
      {children ?? "View only"}
    </p>
  );
}
