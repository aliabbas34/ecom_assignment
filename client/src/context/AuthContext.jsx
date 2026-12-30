import { createContext, useContext, useEffect, useState } from "react";
import { apiGet, apiPost, getToken, removeToken, saveToken } from "../api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoadingUser, setIsLoadingUser] = useState(true);

  // Runs once when the app opens, so refreshing the page keeps the user logged in.
  useEffect(() => {
    async function loadUser() {
      if (getToken()) {
        await refreshUser();
      }

      setIsLoadingUser(false);
    }

    loadUser();
  }, []);

  // Gets the latest user from the backend, including the current coin balance.
  async function refreshUser() {
    try {
      const data = await apiGet("/auth/me");
      setUser(data.user);
    } catch (error) {
      // Only a 401 means the login is no longer valid. After a network problem
      // the token is kept, so the user can simply refresh the page.
      if (error.status === 401) {
        logout();
      }
    }
  }

  async function register(details) {
    const data = await apiPost("/auth/register", details);
    saveToken(data.token);
    setUser(data.user);
  }

  async function login(details) {
    const data = await apiPost("/auth/login", details);
    saveToken(data.token);
    setUser(data.user);
  }

  function logout() {
    removeToken();
    setUser(null);
  }

  const value = { user, isLoadingUser, register, login, logout, refreshUser };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
