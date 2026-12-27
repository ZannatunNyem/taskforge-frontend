export interface User {
  id: number | string;
  name: string;
  email: string;
  role: string;
  profileImage?: string | null;
  demo?: boolean;
}

export interface AuthResponse {
  user: User;
}

export interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: string | null;
  login: () => Promise<void>;
  logout: () => Promise<void>;
}
