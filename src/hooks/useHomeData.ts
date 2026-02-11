import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../store/auth.store';
import { getExpenses } from '../api/expense';
import { getPerformanceSummary, getDailyStats } from '../api/stats';

export const useHomeData = () => {
    const { token } = useAuthStore();
    const now = new Date();

    const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
    const [selectedYear, setSelectedYear] = useState(now.getFullYear());

    // Fetch Recent Expenses
    const { data: expenses = [], isLoading: expensesLoading } = useQuery({
        queryKey: ['recent-expenses'],
        enabled: !!token,
        queryFn: async () => {
            const data = await getExpenses({ month: selectedMonth, year: selectedYear }); // Or just generic latest? Service was fetchExpenses(undefined, undefined) ?
            // expenseService.fetchExpenses() had optional month/year. If not provided it fetched all?
            // Actually it seems it fetched all if params were undefined.
            // But here we want just recent 3.
            return data.slice(0, 3);
        }
    });

    // Fetch Performance Summary
    const { data: performanceData, isLoading: performanceLoading } = useQuery({
        queryKey: ['performanceSummary', selectedMonth, selectedYear],
        enabled: !!token,
        queryFn: () => getPerformanceSummary({ month: selectedMonth, year: selectedYear })
    });

    // Fetch Monthly Attendance Overview
    const { data: attendanceOverview, isLoading: attendanceLoading } = useQuery({
        queryKey: ['attendanceOverview', selectedMonth, selectedYear],
        enabled: !!token,
        queryFn: () => getDailyStats({ month: selectedMonth, year: selectedYear })
    });

    const performance = useMemo(() => ({
        allowance: performanceData?.performance?.employee_total_amount || 10000,
        totalSpent: performanceData?.performance?.monthly_spent_amount || 0,
        remainingBalance: performanceData?.performance?.monthly_remaining_amount ?? ((performanceData?.performance?.employee_total_amount || 10000) - (performanceData?.performance?.monthly_spent_amount || 0)),
        monthlySpent: performanceData?.performance?.monthly_spent_amount || 0,
        globalSpent: performanceData?.performance?.global_spent_amount || 0,
        presentDays: performanceData?.attendance_stats?.present_days || 0,
        inProgressDays: performanceData?.attendance_stats?.in_progress_days || 0,
    }), [performanceData]);

    const calendarDays = useMemo(() => {
        if (!attendanceOverview?.attendance_list) {
            const year = selectedYear;
            const month = selectedMonth - 1;
            const lastDay = new Date(year, month + 1, 0).getDate();
            const days = [];
            for (let i = 1; i <= lastDay; i++) {
                const dateObj = new Date(year, month, i);
                const weekday = dateObj.toLocaleDateString('en-US', { weekday: 'narrow' });
                days.push({ day: i, weekday, status: 'upcoming', isToday: false });
            }
            return days;
        }

        const currentDate = now.getDate();
        const currentMonth = now.getMonth() + 1;
        const currentYear = now.getFullYear();

        return attendanceOverview.attendance_list.map((item: any) => {
            const dateObj = new Date(item.date);
            const d = dateObj.getDate();
            const m = dateObj.getMonth() + 1;
            const y = dateObj.getFullYear();

            const isToday = d === currentDate && m === currentMonth && y === currentYear;

            let uiStatus = 'upcoming';
            if (item.status === 'present') uiStatus = 'completed';
            else if (item.status === 'absent') uiStatus = 'absent';
            else if (item.status === 'in progress') uiStatus = 'active';

            return {
                day: d,
                weekday: item.day?.charAt(0) || 'D',
                status: uiStatus,
                isToday
            };
        }).sort((a: any, b: any) => a.day - b.day);
    }, [attendanceOverview, selectedMonth, selectedYear]);

    const changeYear = (delta: number) => setSelectedYear(prev => prev + delta);

    return {
        selectedMonth,
        setSelectedMonth,
        selectedYear,
        expenses,
        expensesLoading,
        performance,
        performanceLoading,
        attendanceOverview,
        attendanceLoading,
        calendarDays,
        changeYear
    };
};
