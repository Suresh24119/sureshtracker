
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { login, updateProfile, uploadAvatar, deleteAccount } from '../api/auth';
import type { LoginRequest, UpdateProfileInput, User } from '../types/auth'; // Ensure User is imported
import { useAuthStore } from '../store/auth.store';
import { mediaRepository } from '../repositories/media.repository';

export const useAuth = () => {
    const queryClient = useQueryClient();
    // Assuming your store has a setAuth method which takes (token, user)
    // and an updateUser method which takes Partial<User>
    const setAuth = useAuthStore((state) => state.setAuth);
    const updateUserInStore = useAuthStore((state) => state.updateUser);

    const loginMutation = useMutation({
        mutationFn: (credentials: LoginRequest) => login(credentials),
        onSuccess: (data) => {
            // Side effect: Update global store using setAuth
            // We need to map the User type from API to the UserData type in store if they differ slightly,
            // or ensure they are compatible.
            setAuth(data.token, data.user as any); // Cast if necessary or align types
        },
    });

    const updateProfileMutation = useMutation({
        mutationFn: (data: UpdateProfileInput) => updateProfile(data),
        onSuccess: (updatedUser: User) => {
            updateUserInStore(updatedUser as any);
            queryClient.invalidateQueries({ queryKey: ['user'] });
        },
    });

    const uploadAvatarMutation = useMutation({
        mutationFn: async (uri: string) => {
            const formData = mediaRepository.prepareFormData(uri, 'avatar');
            return await uploadAvatar(formData);
        },
        onSuccess: (updatedUser: User) => {
            updateUserInStore(updatedUser as any);
            queryClient.invalidateQueries({ queryKey: ['user'] });
        },
    });

    const deleteAccountMutation = useMutation({
        mutationFn: () => deleteAccount(),
        onSuccess: () => {
            // Handle cleanup, logout, etc.
            useAuthStore.getState().logout();
        }
    });

    return {
        loginMutation,
        updateProfileMutation,
        uploadAvatarMutation,
        deleteAccountMutation,
    };
};
