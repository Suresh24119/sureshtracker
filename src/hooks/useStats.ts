
import { useQuery } from '@tanstack/react-query';
import { getDailyStats, getPerformanceSummary } from '../api/stats';
import type { StatsParams } from '../types/stats';

export const useStats = (params?: StatsParams) => {

    const dailyStatsQuery = useQuery({
        queryKey: ['stats', 'daily', params?.month, params?.year],
        queryFn: () => getDailyStats(params || {}),
        enabled: !!(params?.month), // Only run if month is provided? Or maybe always run if logic allows.
    });

    const performanceSummaryQuery = useQuery({
        queryKey: ['stats', 'performance', params?.month, params?.year],
        queryFn: () => getPerformanceSummary({ month: params!.month!, year: params!.year! }),
        enabled: !!(params?.month && params?.year),
    });

    return {
        dailyStatsQuery,
        performanceSummaryQuery,
    };
};
