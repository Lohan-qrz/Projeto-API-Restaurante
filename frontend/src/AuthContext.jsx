import { useMemo, useState } from "react";
import { api } from "./api";
import { authContext } from "./authContextValue";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("restaurante_user"));
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() =>
    localStorage.getItem("restaurante_token"),
  );

  async function login(email, senha) {
    const result = await api("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, senha }),
    });
    localStorage.setItem("restaurante_token", result.token);
    localStorage.setItem("restaurante_user", JSON.stringify(result.usuario));
    setToken(result.token);
    setUser(result.usuario);
    return result.usuario;
  }

  function logout() {
    localStorage.removeItem("restaurante_token");
    localStorage.removeItem("restaurante_user");
    setToken(null);
    setUser(null);
  }

  const value = useMemo(() => ({ user, token, login, logout }), [user, token]);
  return <authContext.Provider value={value}>{children}</authContext.Provider>;
}
