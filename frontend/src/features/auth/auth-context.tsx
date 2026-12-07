import { createContext, useContext, useEffect, useState, type PropsWithChildren } from "react";
import { apiFetch, setAccessToken } from "../../lib/api.ts";

export type RoleName =
  | "ADMINISTRATOR"
  | "FARMER"
  | "BUYER"
  | "COOPERATIVE"
  | "COORDINATOR"
  | "TRANSPORT_OPERATOR"
  | "DRIVER"
  | "STORAGE_OPERATOR";

export interface CurrentUser {
  id: string;
  email: string;
  displayName: string;
  roles: RoleName[];
}

type SessionResponse = {
  data: { accessToken: string; user: CurrentUser };
};

interface AuthContextValue {
  user: CurrentUser | undefined;
  login(email: string, password: string): Promise<void>;
  register(input: {
    email: string;
    password: string;
    displayName: string;
    role: RoleName;
  }): Promise<void>;
  logout(): Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<CurrentUser>();
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    let active = true;
    apiFetch<{ data: { user: CurrentUser } }>("/api/auth/me")
      .then((response) => {
        if (active) setUser(response.data.user);
      })
      .catch(() => {
        if (active) setUser(undefined);
      })
      .finally(() => {
        if (active) setInitializing(false);
      });
    return () => {
      active = false;
    };
  }, []);

  async function login(email: string, password: string) {
    const response = await apiFetch<SessionResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    setAccessToken(response.data.accessToken);
    setUser(response.data.user);
  }

  async function register(input: {
    email: string;
    password: string;
    displayName: string;
    role: RoleName;
  }) {
    const response = await apiFetch<SessionResponse>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(input),
    });
    setAccessToken(response.data.accessToken);
    setUser(response.data.user);
  }

  async function logout() {
    await apiFetch("/api/auth/logout", { method: "POST" });
    setAccessToken(undefined);
    setUser(undefined);
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {initializing ? (
        <main className="flex min-h-screen items-center justify-center bg-stone-50 text-sm text-stone-600">
          Restoring your session…
        </main>
      ) : children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
