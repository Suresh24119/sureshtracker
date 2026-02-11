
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

export interface StatsParams {
    month?: number;
    year?: number;
}
