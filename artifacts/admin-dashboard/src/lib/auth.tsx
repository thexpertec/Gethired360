import { createContext, useContext, useState, type ReactNode } from "react";

export type RolePermissions = Record<string, Record<string, boolean>>;

export interface AdminUser {
  id: number;
  fullName: string;
  email: string;
  role: string;
  roleId?: number | null;
  avatar?: string;
  rolePermissions?: RolePermissions | null;
}

interface AuthContextType {
  user: AdminUser | null;
  login: (user: AdminUser) => void;
  logout: () => void;
  isAuthenticated: boolean;
  can: (module: string) => boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  login: () => {},
  logout: () => {},
  isAuthenticated: false,
  can: () => true,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AdminUser | null>(() => {
    const stored = localStorage.getItem("adminUser");
    return stored ? JSON.parse(stored) : null;
  });

  const login = (u: AdminUser) => {
    setUser(u);
    localStorage.setItem("adminUser", JSON.stringify(u));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("adminUser");
  };

  // Returns true if the logged-in user may VIEW the given module.
  // Superadmin/admin without a permission role assigned → full access.
  // Users with a permission role → check rolePermissions[module].view.
  const can = (module: string): boolean => {
    if (!user) return false;
    if (user.role === "superadmin" || user.role === "admin") return true;
    if (!user.rolePermissions) return true; // no role assigned → unrestricted
    return !!user.rolePermissions[module]?.view;
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user, can }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
