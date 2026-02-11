export interface User {
    _id: string;
    name: string;
    email: string;
    phone_number: string;
    role: string;
    avatar?: string;
    createdAt: string;
    // Optional compatibility fields
    id?: string;
    phone?: string;
}

export interface AuthState {
    token: string | null;
    user: User | null;
    isAuthenticated: boolean;
}
