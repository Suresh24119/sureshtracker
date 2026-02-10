import api from './api.service';
import { ENDPOINTS } from '../constants/api';

export interface DailyStats {
    allowance: number;
    totalSpent: number;
    remainingBalance: number;
    monthlySpent: number;
    date: string;
}

export const statsService = {
    async getDailyStats(month?: number, year?: number): Promise<DailyStats> {
        try {
            const response = await api.get(ENDPOINTS.STATS_DAILY, {
                params: { month, year }
            });
            return response.data.data;
        } catch (error: any) {
            throw error;
        }
    }
};

export default statsService;
