
import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useQueryClient, useMutation } from '@tanstack/react-query';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createExpense } from '../api/expense';
import { mediaRepository } from '../repositories/media.repository';
import { useBackgroundTask } from '../hooks/useBackgroundTask';

const EXPENSE_FORM_KEY = 'pending_expense_data';

export interface ExpenseFormData {
    title: string;
    category: string;
    amount: string;
    remarks: string;
    date: Date;
}

export const useAddExpense = () => {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { isTracking } = useBackgroundTask();

    const [image, setImage] = useState<string | null>(null);
    const [isRestoring, setIsRestoring] = useState(true);

    const { control, handleSubmit, setValue, reset, formState: { errors }, watch } = useForm<ExpenseFormData>({
        defaultValues: {
            title: '',
            date: new Date(),
            category: '',
            amount: '',
            remarks: ''
        }
    });

    // Restore draft logic
    useEffect(() => {
        const restoreDraft = async () => {
            try {
                const savedData = await AsyncStorage.getItem(EXPENSE_FORM_KEY);
                if (savedData) {
                    const parsed = JSON.parse(savedData);
                    if (parsed.title) setValue('title', parsed.title);
                    if (parsed.amount) setValue('amount', parsed.amount);
                    if (parsed.category) setValue('category', parsed.category);
                    if (parsed.remarks) setValue('remarks', parsed.remarks);
                    if (parsed.date) setValue('date', new Date(parsed.date));
                }

                const recoveredUri = await mediaRepository.handlePendingResult();
                if (recoveredUri) {
                    setImage(recoveredUri);
                }
                await mediaRepository.resumeTrackingIfSuspended();
            } catch (e) {
                console.error(' Restore failed:', e);
            } finally {
                setIsRestoring(false);
            }
        };

        restoreDraft();
    }, [setValue]);

    // Save draft logic
    const allValues = watch();
    useEffect(() => {
        if (isRestoring) return;
        const saveDraft = async () => {
            try {
                await AsyncStorage.setItem(EXPENSE_FORM_KEY, JSON.stringify(allValues));
            } catch (e) {
                console.error(' Save draft failed:', e);
            }
        };
        const timer = setTimeout(saveDraft, 1000);
        return () => clearTimeout(timer);
    }, [allValues, isRestoring]);

    const pickImage = async (useCamera = false) => {
        const uri = await mediaRepository.captureImage(useCamera ? 'camera' : 'library');
        if (uri) setImage(uri);
    };

    const addExpenseMutation = useMutation({
        mutationFn: async (data: ExpenseFormData) => {
            // Prepare FormData using the repository logic, but now explicitly here
            // because `createExpense` expects a raw FormData object.
            const formData = mediaRepository.prepareFormData(image, 'receipt', {
                title: data.title,
                category: data.category,
                amount: data.amount,
                remarks: data.remarks || '',
                expenseDate: data.date.toISOString(),
            });

            return await createExpense(formData);
        },
        onSuccess: async () => {
            // Invalidate relevant queries
            queryClient.invalidateQueries({ queryKey: ['expenses'] });
            queryClient.invalidateQueries({ queryKey: ['stats'] });
            queryClient.invalidateQueries({ queryKey: ['dailyStats'] });
            queryClient.invalidateQueries({ queryKey: ['recent-expenses'] });
            queryClient.invalidateQueries({ queryKey: ['dayExpenses'] });

            Alert.alert("Success", "Expense saved successfully!");
            router.push('/(tabs)/expense');
            reset();
            setImage(null);
            await AsyncStorage.removeItem(EXPENSE_FORM_KEY);
        },
        onError: (error) => {
            console.error("Failed to save expense:", error);
            Alert.alert("Error", "Could not save expense. Please try again.");
        }
    });

    const onSubmit = (data: ExpenseFormData) => {
        addExpenseMutation.mutate(data);
    };

    return {
        control,
        handleSubmit: (fn: any) => handleSubmit(fn),
        onSubmit,
        errors,
        image,
        setImage,
        pickImage,
        isPending: addExpenseMutation.isPending,
        isTracking
    };
};
