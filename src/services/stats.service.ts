import api from './api.service';
import { ENDPOINTS } from '../constants/api';

export interface DailyStats {
    allowance: number;
    totalSpent: number;
    remainingBalance: number;
    monthlySpent: number;
    date: string;
}

export interface PerformanceSummary {
    employee_id: string;
    month: number;
    year: number;
    performance: {
        employee_total_amount: number;
        monthly_spent_amount: number;
        monthly_remaining_amount: number;
        global_spent_amount: number;
    };
    attendance_stats: {
        present_days: number;
        in_progress_days: number;
    };
}

export const statsService = {
    async getDailyStats(month?: number, year?: number): Promise<DailyStats> {
        try {
            let url = `${ENDPOINTS.ATTENDANCE_LIST}?month=${month}`;
            if (year) url += `&year=${year}`;

            const response = await api.get(url);
            // Support both wrapped and unwrapped response structures
            return response.data?.data || response.data;
        } catch (error: any) {
            throw error;
        }
    },

    async getPerformanceSummary(month: number, year: number): Promise<PerformanceSummary> {
        try {
            const url = `${ENDPOINTS.PERFORMANCE_SUMMARY}?month=${month}&year=${year}`;
            const response = await api.get(url);
            return response.data?.data || response.data;
        } catch (error: any) {
            throw error;
        }
    }
};

export default statsService;
