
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

export interface ExpenseSummary {
    total: number;
    count: number;
}

export interface FetchExpensesParams {
    month?: number;
    year?: number;
}

export interface CreateExpenseInput {
    formData: FormData;
}
