import { User as BUser } from "better-auth";
import { Role } from "better-auth/client";
import { Organization } from "better-auth/client/plugins";
import * as SecureStorage from "expo-secure-store";
import { createMMKV } from "react-native-mmkv";
import { create } from "zustand";
import { createJSONStorage, devtools, persist, StateStorage } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";
import { storage } from "./storage";

export interface Session {
  id: string;
  createdAt: Date;
  updatedAt: Date;
  userId: string;
  expiresAt: Date;
  token: string;
  ipAddress?: string | null | undefined;
  userAgent?: string | null | undefined;
}
export interface User extends BUser{
   defaultRole?: string | undefined;
  adminRoles?: (string | string[]) | undefined;
    roles?: { [key in string]?: Role } | undefined;
}
export interface IAuthStore {
  user: User | null;
  Session: Session | null;
  currentOrganization: Organization | null;
  hydrated: boolean;
  setUser: (user: User) => void;
  getUser: () => User | null;
  deleteUser: () => void;
  setSession: (session: Session) => void;
  getSession: () => Session | null;
  updateSession: (session: Partial<Session>) => void;
  setCurrentOrganization: (organization: Organization) => void;
  getCurrentOrganization: () => Organization | null;
  updateUser: (user: Partial<User>) => void;
  setHydrated: () => void;
}

const zustandStorage: StateStorage = {
  getItem: async (name: string): Promise<string | null> => {
    try {
      const sessionData = await SecureStorage.getItemAsync(`${name}-session`);
      const restDataString = storage.getString(name);
      if (!restDataString) {
        return null;
      }
      const restData = JSON.parse(restDataString);

      if (sessionData && restData?.state) {
        restData.state.Session = JSON.parse(sessionData);
      }
      return JSON.stringify(restData);
    } catch (error) {
      console.error("Error getting item from zustandStorage:", error);
      return null;
    }
  },
  setItem: async (name: string, value: string): Promise<void> => {
    try {
      const data = JSON.parse(value);
      if (data?.state?.Session) {
        await SecureStorage.setItemAsync(
          `${name}-session`,
          JSON.stringify(data.state.Session)
        );
      } else {
        await SecureStorage.deleteItemAsync(`${name}-session`);
      }
      if (data?.state) {
        delete data.state.Session;
      }
      storage.set(name, JSON.stringify(data));
    } catch (error) {
      console.error("Error setting item in zustandStorage:", error);
    }
  },
  removeItem: async (name: string): Promise<void> => {
    try {
      await SecureStorage.deleteItemAsync(`${name}-session`);
      storage.remove(name);
    } catch (error) {
      console.error("Error removing item in zustandStorage:", error);
    }
  },
};

export const useAuthStore = create<IAuthStore>()(
  devtools(
    persist(
      immer((set, get) => ({
        user: null,
        currentOrganization: null,
        Session: null,
        hydrated: false,
        setUser(user) {
          set({ user });
        },
        getUser() {
          return get().user;
        },
        deleteUser() {
          set({ user: null });
        },
        updateUser(user: Partial<User>) {
          const currentUser = get().user;
          if (currentUser) {
            set({ user: { ...currentUser, ...user } });
          }
        },
        setSession(session) {
          set({ Session: session });
        },
        getSession() {
          return get().Session;
        },
        updateSession(session: Partial<Session>) {
          const currentSession = get().Session;
          if (currentSession) {
            set({ Session: { ...currentSession, ...session } });
          }
        },
        setCurrentOrganization(organization) {
          set({ currentOrganization: organization });
        },
        getCurrentOrganization() {
          return get().currentOrganization;
        },
        setHydrated() {
          set({ hydrated: true });
        },
      })),
      {
        name: "auth-store",
        storage: createJSONStorage(() => zustandStorage),
        onRehydrateStorage: () => (state) => {
          if (state) {
            state.setHydrated();
          }
        },
      }
    )
  )
);
export const useIsAuthenticated = () => {
  const Session = useAuthStore((state) => state.Session);
  if (!Session) return false;
  return new Date() < new Date(Session.expiresAt);
};