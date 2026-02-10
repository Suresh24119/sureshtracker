export interface User {
    id: string;
    email: string;
    name: string;
    phone?: string;
}

export interface AuthState {
    token: string | null;
    user: User | null;
    isAuthenticated: boolean;
}
