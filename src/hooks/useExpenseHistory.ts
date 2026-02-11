import { useState, useMemo, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import { getExpenses } from '../api/expense';
import type { Expense } from '../types/expense';
import { useAuthStore } from '../store/auth.store';

export interface SectionData {
    title: string;
    dateKey: string;
    data: Expense[];
    total: number;
    hasReceipt?: boolean;
}

const groupExpensesByDate = (data: Expense[]): SectionData[] => {
    const groups: { [key: string]: Expense[] } = {};

    data.forEach((item) => {
        const dateKey = dayjs(item.expenseDate).format("YYYY-MM-DD");
        if (!groups[dateKey]) {
            groups[dateKey] = [];
        }
        groups[dateKey].push(item);
    });

    return Object.keys(groups)
        .sort((a, b) => dayjs(b).unix() - dayjs(a).unix())
        .map((date) => ({
            title: dayjs(date).format("DD MMM YYYY"),
            dateKey: date,
            data: groups[date],
            total: groups[date].reduce((sum, item) => sum + item.amount, 0),
            hasReceipt: groups[date].some(item => !!item.receiptUrl)
        }));
};

export const useExpenseHistory = () => {
    const { token } = useAuthStore();
    const now = new Date();

    const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
    const [selectedYear, setSelectedYear] = useState(now.getFullYear());
    const [showPeriodSelector, setShowPeriodSelector] = useState(false);

    const {
        data: expenses = [],
        isLoading: loading,
        refetch: onRefresh,
        isRefetching: refreshing
    } = useQuery({
        queryKey: ['expenses', selectedMonth, selectedYear],
        enabled: !!token,
        queryFn: async () => {
            return await getExpenses({ month: selectedMonth, year: selectedYear });
        }
    });

    const changeYear = useCallback((delta: number) => {
        setSelectedYear(prev => prev + delta);
    }, []);

    const sections = useMemo(() => groupExpensesByDate(expenses), [expenses]);

    const togglePeriodSelector = useCallback(() => {
        setShowPeriodSelector(prev => !prev);
    }, []);

    return {
        selectedMonth,
        setSelectedMonth,
        selectedYear,
        changeYear,
        showPeriodSelector,
        togglePeriodSelector,
        sections,
        loading,
        refreshing,
        onRefresh
    };
};
