
import api from '../services/api.service';
import { ENDPOINTS } from '../constants/api';
import type { LoginRequest, LoginResponse, User, UpdateProfileInput } from '../types/auth';

export const login = async (credentials: LoginRequest): Promise<LoginResponse> => {
    const response = await api.post(ENDPOINTS.LOGIN, credentials);
    return response.data;
};

export const updateProfile = async (data: UpdateProfileInput): Promise<User> => {
    const response = await api.post('/user/update-profile', data);
    return response.data.data;
};

export const uploadAvatar = async (formData: FormData): Promise<User> => {
    const response = await api.post('/user/upload-avatar', formData);
    return response.data.data;
};

export const deleteAccount = async (): Promise<void> => {
    await api.post('/user/delete-account', {});
};
