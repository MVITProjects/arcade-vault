"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react";

export interface User {
  name: string;
}

interface UserContextValue {
  user: User | null;
  login: (user: User) => void;
  signOut: () => void;
}

const STORAGE_KEY = "av_user";
const CHANGE_EVENT = "av-user-change";

const UserContext = createContext<UserContextValue | null>(null);

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}

const getSnapshot = () => localStorage.getItem(STORAGE_KEY);
// Server and first hydration render as guest, so there is no hydration mismatch.
const getServerSnapshot = () => null;

export function UserProvider({ children }: { children: React.ReactNode }) {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const user = useMemo<User | null>(() => {
    if (!raw) return null;
    try {
      return JSON.parse(raw) as User;
    } catch {
      return null;
    }
  }, [raw]);

  const login = useCallback((u: User) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  const signOut = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  const value = useMemo(() => ({ user, login, signOut }), [user, login, signOut]);

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUser(): UserContextValue {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used inside <UserProvider>");
  return ctx;
}
