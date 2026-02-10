import { useState } from 'react';
import { useRouter } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import authService from '../services/auth.service';
import { authStore } from '../store/auth.store';

export const useLogin = () => {
    const router = useRouter();
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const loginMutation = useMutation({
        mutationFn: () => authService.login({ phone_number: phone, password }),
        onSuccess: async (data: any) => {
            console.log('📦 [Login] Response Data Structure:', JSON.stringify(data, null, 2));

            const token = data.data?.token || data.token;
            const user = data.data?.user || data.user || data.data?.employee || data.employee;

            if (!token) {
                console.error('❌ [Login] Token missing in response! Inspect data structure above.');
                alert('Login failed: Token missing in server response.');
                return;
            }

            console.log('🔑 [Login] Success! Token received. Updating store...');
            await authStore.setAuth(token, user);
            console.log('✅ [Login] Store updated. Navigating to Permissions...');
            router.replace('/(auth)/permissions');
        },
        onError: (error: any) => {
            console.error('❌ [Login Screen Error]:', JSON.stringify(error.response?.data || error.message, null, 2));
            const errorMessage = error.response?.data?.message || error.response?.data?.msg || error.message;
            alert(errorMessage || 'Login failed. Please check your credentials.');
        }
    });

    const handleLogin = () => {
        if (!phone || !password) return;
        loginMutation.mutate();
    };

    return {
        phone,
        setPhone,
        password,
        setPassword,
        showPassword,
        setShowPassword,
        loginMutation,
        handleLogin,
    };
};
