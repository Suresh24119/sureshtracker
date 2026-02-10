import api from './api.service';
import { authStore } from '../store/auth.store';
import { API_URL } from '../constants/config';

export const userService = {
    async updateProfile(name: string, email: string) {
        try {
            const response = await api.post('/user/update-profile', {
                name,
                email
            });
            return response.data.data;
        } catch (error: any) {
            throw error;
        }
    },

    async deleteAccount() {
        try {
            const response = await api.post('/user/delete-account', {});
            return response.data;
        } catch (error: any) {
            throw error;
        }
    },

    async uploadAvatar(uri: string) {
        try {
            const formData = new FormData();
            formData.append('avatar', {
                uri: uri,
                name: 'profile.jpg',
                type: 'image/jpeg',
            } as any);

            const response = await api.post('/user/upload-avatar', formData);


            return response.data.data;
        } catch (error: any) {
            throw error;
        }
    }
};
