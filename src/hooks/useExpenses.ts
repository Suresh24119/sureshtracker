
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getExpenses, createExpense } from '../api/expense';
import type { Expense, FetchExpensesParams } from '../types/expense';

import { mediaRepository } from '../repositories/media.repository';

export const useExpenses = (params?: FetchExpensesParams) => {
    const queryClient = useQueryClient();

    const expensesQuery = useQuery({
        queryKey: ['expenses', params?.month, params?.year],
        queryFn: () => getExpenses(params || {}),
    });

    const createExpenseMutation = useMutation({
        mutationFn: async ({ uri, ...fields }: { uri: string | null; title: string; amount: string; category: string; date: string; remarks?: string }) => {
            const formData = mediaRepository.prepareFormData(uri, 'receipt', fields);
            return await createExpense(formData);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['expenses'] });
        },
    });

    return {
        expensesQuery,
        createExpenseMutation,
    };
};
