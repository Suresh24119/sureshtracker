import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import dayjs from 'dayjs';
import expenseService, { Expense } from '../services/expense.service';
import api from '../services/api.service';
import { ENDPOINTS } from '../constants/api';
import { useAuthStore } from '../store/auth.store';

export const useExpenseDetail = () => {
    const { date } = useLocalSearchParams();
    const { token } = useAuthStore();
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [modalVisible, setModalVisible] = useState(false);

    // Fetch Global Stats for Allowance (Optional but used in original for potential extensions)
    const { data: statsData } = useQuery({
        queryKey: ['dailyStats'],
        enabled: !!token,
        queryFn: async () => {
            const res = await api.get(ENDPOINTS.STATS_DAILY);
            return res.data.data;
        }
    });

    // Fetch Day Specific Expenses
    const { data: dayExpenses = [], isLoading: loading } = useQuery({
        queryKey: ['dayExpenses', date],
        enabled: !!date && !!token,
        queryFn: async () => {
            const allExpenses = await expenseService.fetchExpenses();
            return allExpenses.filter(
                (e: Expense) => dayjs(e.expenseDate).format("YYYY-MM-DD") === date
            );
        }
    });

    const dailyTotal = useMemo(() =>
        dayExpenses.reduce((sum: number, item: Expense) => sum + item.amount, 0),
        [dayExpenses]);

    const handleViewImage = (url: string | null) => {
        if (!url) return;
        setSelectedImage(url);
        setModalVisible(true);
    };

    return {
        date: date as string,
        dayExpenses,
        loading,
        dailyTotal,
        selectedImage,
        modalVisible,
        setModalVisible,
        handleViewImage,
        statsData
    };
};
