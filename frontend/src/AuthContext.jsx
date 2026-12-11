import { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:5001",
    withCredentials: true,
});

const AuthContext = createContext(null);

// auth wrapper for the app
export default function AuthProvider({ children }) {
  const [isLoggedIn, setIsLoggedIn] = useState(null); // logged-in state of user
  const [loading, setLoading] = useState(true); // whether the logged-in state has been loaded

  useEffect(() => {
    const checkAuthentication = async () => {
      try {
        const response = await api.get("/api/check-auth");

        if (typeof response.data.isLoggedIn !== "boolean") {
          throw new Error("Invalid authentication response.");
        }
        console.log("Logged in state: " + response.data.isLoggedIn);
        setIsLoggedIn(response.data.isLoggedIn);
      } catch (error) {
        console.error("Authentication check failed:", error);
        setIsLoggedIn(false);
      } finally {
        setLoading(false);
      }
    };

    checkAuthentication();
  }, []);

  return (
    <AuthContext.Provider value={{ isLoggedIn, setIsLoggedIn, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

// use this in any component that needs to know the logged in state
export function useAuth() {
  return useContext(AuthContext);
}
