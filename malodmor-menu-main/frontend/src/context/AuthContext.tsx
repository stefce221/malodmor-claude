import { createContext, useState, useContext, type ReactNode } from "react";

interface AuthContextType {
  token: string | null;
  login: (token: string) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Here we use the imported `ReactNode` type for the children prop.
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  // We use a function inside useState to ensure localStorage is only read once on initial load.
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem("authToken")
  );

  const login = (newToken: string) => {
    setToken(newToken);
    localStorage.setItem("authToken", newToken);
  };

  const logout = () => {
    setToken(null);
    localStorage.removeItem("authToken");
    // A more robust way to force a redirect in React Router v6+
    window.location.href = "/login";
  };

  const isAuthenticated = !!token;

  return (
    <AuthContext.Provider value={{ token, login, logout, isAuthenticated }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
