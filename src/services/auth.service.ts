import api from './api.service';
import { ENDPOINTS } from '../constants/api';

export const authService = {
    async login(credentials: { phone_number: string; password: string }) {
        try {
            const response = await api.post(ENDPOINTS.LOGIN, credentials);
            return response.data; // Return the whole object to access token and user
        } catch (error: any) {
            throw error;
        }
    }
};

export default authService;
