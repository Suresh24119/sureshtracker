
import api from '../services/api.service';
import { ENDPOINTS } from '../constants/api';
import type { DailyStats, PerformanceSummary, StatsParams } from '../types/stats';

export const getDailyStats = async (params: StatsParams): Promise<DailyStats> => {
    const { month, year } = params;
    let url = `${ENDPOINTS.ATTENDANCE_LIST}?month=${month}`;
    if (year) url += `&year=${year}`;

    const response = await api.get(url);
    return response.data?.data || response.data;
};

export const getPerformanceSummary = async (params: { month: number; year: number }): Promise<PerformanceSummary> => {
    const { month, year } = params;
    const url = `${ENDPOINTS.PERFORMANCE_SUMMARY}?month=${month}&year=${year}`;
    const response = await api.get(url);
    return response.data?.data || response.data;
};

export const getStatsDaily = async (): Promise<any> => {
    const response = await api.get(ENDPOINTS.STATS_DAILY);
    return response.data.data;
};
