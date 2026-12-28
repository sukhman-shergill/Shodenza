import type { UserRole } from "@/lib/utils";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  walletAddress?: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (user: User) => void;
  logout: () => void;
  setRole: (role: UserRole) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      login: (user) => {
        if (typeof document !== "undefined") {
          document.cookie = `shodenza-auth-role=${
            user.role
          }; path=/; max-age=${60 * 60 * 24 * 7}; samesite=lax`;
        }
        set({ user, isAuthenticated: true });
      },
      logout: () => {
        // Clear server session cookie via API
        fetch("/api/auth", { method: "DELETE" }).catch(() => {});
        if (typeof document !== "undefined") {
          document.cookie =
            "shodenza-auth-role=; path=/; max-age=0; samesite=lax";
          document.cookie =
            "shodenza-session=; path=/; max-age=0; samesite=lax";
        }
        set({ user: null, isAuthenticated: false });
      },
      setRole: (role) =>
        set((state) => {
          if (typeof document !== "undefined") {
            document.cookie = `shodenza-auth-role=${role}; path=/; max-age=${
              60 * 60 * 24 * 7
            }; samesite=lax`;
          }
          return {
            user: state.user ? { ...state.user, role } : null,
          };
        }),
    }),
    {
      name: "shodenza-auth-storage",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
