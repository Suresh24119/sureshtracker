import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useTheme } from '../../context/ThemeContext';
import { useAuthStore } from '../../store/auth.store';
import BatteryOptimizationPrompt from '../UI/BatteryOptimizationPrompt';

interface NavigationStackProps {
    isReady: boolean;
}

/**
 * Component that renders the navigation stack with proper theming
 */
export const NavigationStack: React.FC<NavigationStackProps> = ({ isReady }) => {
    const { colors, isDark } = useTheme();
    const token = useAuthStore((state) => state.token);
    const user = useAuthStore((state) => state.user);

    if (!isReady) return null;

    return (
        <>
            <StatusBar style={isDark ? 'light' : 'dark'} />

            {/* Battery Optimization Prompt (shown once on Android) */}
            {token && <BatteryOptimizationPrompt userId={user?.id} />}

            <Stack
                screenOptions={{
                    headerStyle: {
                        backgroundColor: colors.background,
                    },
                    headerTintColor: colors.text,
                    headerTitleStyle: {
                        fontWeight: 'bold',
                    },
                    contentStyle: {
                        backgroundColor: colors.background,
                    },
                    headerShadowVisible: false,
                    headerShown: false,
                    animation: 'none',
                    animationDuration: 0,
                }}
            >
                <Stack.Screen name="index" />
            </Stack>
        </>
    );
};
