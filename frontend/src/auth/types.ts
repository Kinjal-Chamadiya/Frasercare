export interface AuthUser {
  name: string;
  role: string;
  initials: string;
  username: string;
  isDemo: boolean;
}

export interface AuthContextValue {
  user: AuthUser | null;
  ready: boolean;
  entraConfigured: boolean;
  signInWithMicrosoft: () => Promise<void>;
  signInDemo: () => void;
  signOut: () => Promise<void>;
}
