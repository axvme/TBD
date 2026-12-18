import { create } from "zustand";
import type { AuthService, AuthSession, AuthUser } from "@tbd/contracts";

interface AuthState {
  status: "loading" | "guest" | "account";
  user: AuthUser | null;
  session: AuthSession | null;
  serviceAvailable: boolean | null;
  hydrate: (service: AuthService) => Promise<void>;
  setAccount: (user: AuthUser, session: AuthSession) => void;
  setGuest: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  status: "loading",
  user: null,
  session: null,
  serviceAvailable: null,
  hydrate: async (service) => {
    try {
      const result = await service.getSession();
      if (result) {
        set({
          status: "account",
          user: result.user,
          session: result.session,
          serviceAvailable: true,
        });
      } else {
        set({ status: "guest", user: null, session: null, serviceAvailable: true });
      }
    } catch {
      // Guest/local mode remains fully usable when the optional account service is down.
      set({ status: "guest", user: null, session: null, serviceAvailable: false });
    }
  },
  setAccount: (user, session) => {
    set({ status: "account", user, session, serviceAvailable: true });
  },
  setGuest: () => {
    set({ status: "guest", user: null, session: null });
  },
}));
