import { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // meriksa apakah user masih memiliki sesi login
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await api.get("/auth/me");
        
        //coba doang buat cek console
        console.log("AUTH USER:", response.data);

        setUser(response.data.user ?? response.data);
      } catch (error) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = async (username, password) => {
    await api.post("/auth/login", { username, password });

    // ambil informasi user dari sesi yang baru dibuat
    const response = await api.get("/auth/me");

    //coba doang bntr buat cek console
    console.log("AUTH USER:", response.data);

    setUser(response.data.user ?? response.data);
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
