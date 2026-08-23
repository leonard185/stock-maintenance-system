import { createContext } from "react";
import type { User, Session } from "@supabase/supabase-js";

export type UserRole =
  | "administrator"
  | "manager"
  | "store_keeper";

export interface Profile {
  id: string;
  full_name: string;
  role: UserRole;
}

export interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

export const AuthContext =
  createContext<AuthContextType | undefined>(undefined);