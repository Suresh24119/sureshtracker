import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';

export interface UserData {
    id: string;
    _id?: string;
    email: string;
    name: string;
    phone?: string;
    avatar?: string;
    role?: string;
    createdAt?: string;
}

interface AuthState {
    token: string | null;
    user: UserData | null;
    isValidating: boolean; // For initial load
    init: () => Promise<void>;
    setAuth: (token: string, user: UserData) => Promise<void>;
    logout: () => Promise<void>;
    isAuthenticated: () => boolean;
    updateUser: (updates: Partial<UserData>) => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
    token: null,
    user: null,
    isValidating: true,

    init: async () => {
        try {
            const token = await SecureStore.getItemAsync('userToken');
            const userData = await SecureStore.getItemAsync('userData');

            if (token && userData) {
                set({
                    token,
                    user: JSON.parse(userData),
                    isValidating: false
                });
            } else {
                set({ token: null, user: null, isValidating: false });
            }
        } catch (e) {
            console.error('Auth Store Init Error:', e);
            set({ token: null, user: null, isValidating: false });
        }
    },

    setAuth: async (token: string, user: UserData) => {
        console.log('🗝️ [AuthStore] Setting Token:', token?.substring(0, 10) + '...');
        set({ token, user, isValidating: false });
        try {
            if (token) {
                await SecureStore.setItemAsync('userToken', token);
            }
            if (user) {
                await SecureStore.setItemAsync('userData', JSON.stringify(user));
            }
            console.log('✅ [AuthStore] Persistence successful');
        } catch (e) {
            console.error('❌ [AuthStore] Persistence failed:', e);
        }
    },

    logout: async () => {
        set({ token: null, user: null });
        await SecureStore.deleteItemAsync('userToken');
        await SecureStore.deleteItemAsync('userData');
    },

    isAuthenticated: () => !!get().token,

    updateUser: async (updates: Partial<UserData>) => {
        const currentUser = get().user;
        if (!currentUser) return;

        const updatedUser = { ...currentUser, ...updates };
        set({ user: updatedUser });

        try {
            await SecureStore.setItemAsync('userData', JSON.stringify(updatedUser));
            console.log('✅ [AuthStore] User update persisted');
        } catch (e) {
            console.error('❌ [AuthStore] User update persistence failed:', e);
        }
    },
}));

// Deprecated export for backward compatibility during refactor, 
// but services should prefer useAuthStore.getState()
export const authStore = {
    getAuth: () => {
        const state = useAuthStore.getState();
        return { token: state.token, user: state.user };
    },
    logout: () => useAuthStore.getState().logout(),
    setAuth: (token: string, user: UserData) => useAuthStore.getState().setAuth(token, user),
    init: () => useAuthStore.getState().init(),
};
