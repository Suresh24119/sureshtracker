
import api from '../services/api.service';
import type { Expense, FetchExpensesParams } from '../types/expense';

export const getExpenses = async (params: FetchExpensesParams): Promise<Expense[]> => {
    const response = await api.get('/expense', { params });
    return response.data.data;
};

export const createExpense = async (formData: FormData): Promise<Expense> => {
    const response = await api.post('/expense', formData);
    return response.data.data;
};
