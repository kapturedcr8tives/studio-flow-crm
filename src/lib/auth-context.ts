import { createContext } from "react";

export type Role = "superadmin" | "designer" | "client";

export interface User {
  id: string;
  name: string;
  roles: Role[];
}

export interface AuthContextValue {
  user: User | null;
  isAuthenticated: boolean;
  hasRole: (role: Role | Role[]) => boolean;
  signInAs: (roles: Role[], name?: string) => void;
  signInWithToken: (jwt: string) => void;
  signOut: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
