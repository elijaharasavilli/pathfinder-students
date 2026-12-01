import { useEffect } from "react";
import { useAuth } from "@/context/auth";
import { startErrorReports } from "@/lib/errorReports";

/** Sends crash reports for signed-in students (see lib/errorReports). Renders nothing. */
export function ErrorReporter() {
  const { user } = useAuth();
  useEffect(() => (user ? startErrorReports(user.uid) : undefined), [user]);
  return null;
}
