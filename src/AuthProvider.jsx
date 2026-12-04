import { useMemo, useState } from "react";
import AuthContext from "./AuthContext";
import { clearSession, getStoredSession, persistSession } from "./auth";

export default function AuthProvider({ children }) {
  const [session, setSession] = useState(() => getStoredSession());

  const login = (nextSession) => {
    setSession(nextSession);
    persistSession(nextSession);
  };

  const logout = () => {
    setSession(null);
    clearSession();
  };

  const value = useMemo(
    () => ({
      session,
      token: session?.token || null,
      currentUser: session?.user || null,
      isAuthenticated: Boolean(session?.token && session?.user),
      login,
      logout,
    }),
    [session]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}