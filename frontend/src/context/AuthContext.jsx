import { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api";
const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!localStorage.getItem("ticket_token")) {
      setLoading(false);
      return;
    }
    api
      .get("/auth/me")
      .then((r) => setUser(r.data.user))
      .catch(() => localStorage.removeItem("ticket_token"))
      .finally(() => setLoading(false));
  }, []);
  const signIn = (token, nextUser) => {
    localStorage.setItem("ticket_token", token);
    setUser(nextUser);
  };
  const signOut = () => {
    localStorage.removeItem("ticket_token");
    setUser(null);
  };
  return (
    <AuthContext.Provider value={{ user, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}
