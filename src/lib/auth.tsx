import React, { useCallback, useMemo, useState } from "react";
import { AuthContext, AuthContextValue, Role, User } from "./auth-context";

type JwtClaims = {
  sub?: string;
  name?: string;
  preferred_username?: string;
  email?: string;
  role?: Role | Role[];
  roles?: Role[];
  [k: string]: unknown;
};

const parseJwt = (token: string): JwtClaims | null => {
  try {
    const payload = token.split(".")[1];
    const decoded = JSON.parse(atob(payload.replace(/-/g, "+").replace(/_/g, "/")));
    return decoded as JwtClaims;
  } catch (e) {
    return null;
  }
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  // NOTE: Minimal in-memory/JWT-based auth. Replace with real auth later.
  const [user, setUser] = useState<User | null>(() => {
    try {
      const cached = localStorage.getItem("auth:user");
      return cached ? (JSON.parse(cached) as User) : null;
    } catch {
      return null;
    }
  });

  const signInAs: AuthContextValue["signInAs"] = useCallback((roles, name) => {
    const u = { id: crypto.randomUUID(), name: name || "Demo User", roles } as User;
    setUser(u);
    try { localStorage.setItem("auth:user", JSON.stringify(u)); } catch (e) {
      // ignore storage failures (private mode, etc.)
    }
  }, []);

  const signOut = useCallback(() => {
    setUser(null);
    try { localStorage.removeItem("auth:user"); localStorage.removeItem("auth:token"); } catch (e) {
      // ignore
    }
  }, []);

  const signInWithToken: AuthContextValue["signInWithToken"] = useCallback((jwt: string) => {
    const claims = parseJwt(jwt) || {} as JwtClaims;
    const roles: Role[] = (Array.isArray(claims.roles) ? claims.roles : (claims.role ? [claims.role] : [])) as Role[];
    const name: string = (claims.name as string) || (claims.preferred_username as string) || (claims.email as string) || "User";
    const sub: string = (claims.sub as string) || crypto.randomUUID();
    const u: User = { id: sub, name, roles: Array.isArray(roles) && roles.length ? roles : ["client"] };
    setUser(u);
    try { localStorage.setItem("auth:user", JSON.stringify(u)); localStorage.setItem("auth:token", jwt); } catch (e) {
      // ignore
    }
  }, []);

  const hasRole: AuthContextValue["hasRole"] = useCallback(
    (role) => {
      if (!user) return false;
      const required = Array.isArray(role) ? role : [role];
      return required.some((r) => user.roles.includes(r));
    },
    [user]
  );

  const value = useMemo<AuthContextValue>(
    () => ({ user, isAuthenticated: !!user, hasRole, signInAs, signInWithToken, signOut }),
    [user, hasRole, signInAs, signInWithToken, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

