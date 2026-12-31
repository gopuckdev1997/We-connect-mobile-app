import { create } from "zustand";
import * as SecureStore from "expo-secure-store";
import type { ConfirmationResult } from "@react-native-firebase/auth";

const SESSION_KEY = "we-connect.session";

export interface SessionUser {
  id: number;
  role: "ADMIN" | "WORKER" | "CUSTOMER" | null;
  profileCompleted: boolean;
  phoneNumber?: string;
  fireBaseUid?: string;
}

interface Session {
  accessToken: string | null;
  user: SessionUser | null;
  newUser: boolean;
  // Role picked on the welcome screen. `user.role` stays null until onboarding.
  role: string | null;
  workerId: number | null;
}

interface FireBaseState extends Session {
  phoneNumber: string;
  // Result of signInWithPhoneNumber. Holds functions, so it lives in memory only.
  confirmSession: ConfirmationResult | null;

  setPhoneNumber: (phoneNumber: string) => void;
  setConfirmSession: (confirmSession: ConfirmationResult | null) => void;
  saveSession: (
    accessToken: string,
    user: SessionUser,
    newUser: boolean,
    role?: string | null,
    workerId?: number | null
  ) => Promise<void>;
  clearSession: () => Promise<void>;
}

const EMPTY_SESSION: Session = {
  accessToken: null,
  user: null,
  newUser: false,
  role: null,
  workerId: null,
};

// Read synchronously so the token is ready before the first API request.
const readStoredSession = (): Session => {
  try {
    const stored = SecureStore.getItem(SESSION_KEY);
    return stored ? { ...EMPTY_SESSION, ...JSON.parse(stored) } : EMPTY_SESSION;
  } catch (error) {
    console.warn("Could not read the saved session", error);
    return EMPTY_SESSION;
  }
};

export const useFireBaseStore = create<FireBaseState>((set) => ({
  ...readStoredSession(),
  phoneNumber: "",
  confirmSession: null,

  setPhoneNumber: (phoneNumber) => set({ phoneNumber }),
  setConfirmSession: (confirmSession) => set({ confirmSession }),

  saveSession: async (accessToken, user, newUser, role, workerId) => {
    const session: Session = {
      accessToken,
      user,
      newUser,
      role: role ?? null,
      workerId: workerId ?? null,
    };
    set({ ...session, confirmSession: null });
    await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(session));
  },

  clearSession: async () => {
    set({ ...EMPTY_SESSION, confirmSession: null });
    await SecureStore.deleteItemAsync(SESSION_KEY);
  },
}));
