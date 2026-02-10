import api from './api.service';
import { mediaRepository } from '../repositories/media.repository';

export interface Expense {
    _id: string;
    title: string;
    category: string;
    amount: number;
    remarks?: string;
    expenseDate: string;
    receiptUrl?: string;
    status: 'pending' | 'approved' | 'rejected';
}

/**
 * Fetch all expenses for the current user, optionally filtered by month and year
 */
export const fetchExpenses = async (month?: number, year?: number): Promise<Expense[]> => {
    try {
        const response = await api.get('/expense', {
            params: { month, year }
        });
        return response.data.data;
    } catch (error) {
        console.error('❌ Failed to fetch expenses:', error);
        throw error;
    }
};

/**
 * Add a new expense (expects fields like title, category, amount, etc.)
 */
export const addExpense = async (uri: string | null, fields: any): Promise<Expense> => {
    try {
        const formData = mediaRepository.prepareFormData(uri, 'receipt', fields);
        const response = await api.post('/expense', formData);
        return response.data.data;
    } catch (error) {
        console.error('❌ Failed to add expense:', error);
        throw error;
    }
};

const expenseService = {
    fetchExpenses,
    addExpense,
};

export default expenseService;
