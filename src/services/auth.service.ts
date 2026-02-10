import api from './api.service';
import { ENDPOINTS } from '../constants/api';

export const authService = {
    async login(credentials: { phone: string; password: string }) {
        try {
            // Include both 'phone' and 'phone_number' to support different backend requirements
            const payload = {
                ...credentials,
                phone_number: credentials.phone
            };
            const response = await api.post(ENDPOINTS.LOGIN, payload);
            return response.data; // Return the whole object to access token and user
        } catch (error: any) {
            throw error;
        }
    }
};

export default authService;
