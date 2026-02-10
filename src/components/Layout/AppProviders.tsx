import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from '../../context/ThemeContext';
import { AlertProvider } from '../../context/AlertContext';

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            retry: 2,
            refetchOnWindowFocus: false,
            staleTime: 30000,
        },
    },
});

interface AppProvidersProps {
    children: React.ReactNode;
}

/**
 * Wrapper component that provides all app-level context providers
 */
export const AppProviders: React.FC<AppProvidersProps> = ({ children }) => {
    return (
        <SafeAreaProvider>
            <QueryClientProvider client={queryClient}>
                <ThemeProvider>
                    <AlertProvider>
                        {children}
                    </AlertProvider>
                </ThemeProvider>
            </QueryClientProvider>
        </SafeAreaProvider>
    );
};
