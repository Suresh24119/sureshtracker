import { useEffect, useState, useRef } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppState, Alert } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Colors } from '../src/constants/colors';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { connectSocket, disconnectSocket } from '../src/services/socket.service';
import { initDB } from '../src/services/db';
import '../src/services/background.task';
import '../src/services/location.service';
import { authStore, useAuthStore } from '../src/store/auth.store';
import { ThemeProvider, useTheme } from '../src/context/ThemeContext';
import { AlertProvider } from '../src/context/AlertContext';
import { useLocationGuard } from '../src/hooks/useLocationGuard';
import { startBackgroundTracking, stopBackgroundTracking } from '../src/services/location.service';
import { getActiveSession, endSession } from '../src/services/db';
import { emitLocationUpdate } from '../src/services/socket.service';
import { seedJan21Data } from '../src/services/seed';
import BatteryOptimizationPrompt from '../src/components/UI/BatteryOptimizationPrompt';
import * as Location from 'expo-location';

const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            retry: 2,
            refetchOnWindowFocus: false,
            staleTime: 30000,
        },
    },
});

function RootLayoutContent({ isReady }: { isReady: boolean }) {
    const { colors, isDark } = useTheme();
    const token = useAuthStore((state) => state.token);
    const user = useAuthStore((state) => state.user);

    if (!isReady) return null;

    return (
        <>
            <StatusBar style={isDark ? 'light' : 'dark'} />
            {/* 🔋 Battery Optimization Prompt (shown once on Android) */}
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
}

export default function RootLayout() {
    const router = useRouter();
    const segments = useSegments();
    const initialized = useRef(false);
    const [isReady, setIsReady] = useState(false);
    const token = useAuthStore((state) => state.token);
    const isAuthenticated = !!token;

    // Guard against location disabling/revoking while app is active
    useLocationGuard({
        onPause: async () => {
            console.log('🟠 [Guard] Location lost - Pausing GPS stream');
            await stopBackgroundTracking();
            Alert.alert(
                "Tracking Paused",
                "Location access was lost. Moving or GPS might be disabled. Tracking will resume automatically once restored.",
                [{ text: "OK" }]
            );
        },
        onResume: async () => {
            console.log('🟢 [Guard] Location restored - Resuming GPS stream');
            const success = await startBackgroundTracking(true); // Silent resume
            if (success) {
                console.log('✅ [Guard] Tracking resumed silently');
            }
        }
    }, isReady && isAuthenticated);

    // Initial Preparation
    useEffect(() => {
        if (initialized.current) return;
        initialized.current = true;

        const prepare = async () => {
            console.log("🔥 App mounted");
            try {
                await Promise.all([
                    authStore.init(),
                    initDB(),
                ]);
                await seedJan21Data();
                connectSocket();
            } catch (e) {
                console.error('Initialization error:', e);
            } finally {
                setIsReady(true);
            }
        };
        prepare();
    }, []);

    // Navigation and Auth Flow Tracking
    useEffect(() => {
        const token = useAuthStore.getState().token;
        // console.log(`🔍 [AuthGate] Check: isReady=${isReady}, isAuthenticated=${isAuthenticated}, segments=${JSON.stringify(segments)}, tokenPresent=${!!token}`);
        if (!isReady) return;

        const checkFlow = async () => {
            const segs = segments as any;
            const currentGroup = segs[0];
            const inAuthGroup = currentGroup === '(auth)';

            if (isAuthenticated) {
                // User is logged in, check permissions
                const { checkLocationPermissions } = require('../src/utils/permissions');
                const hasPermissions = await checkLocationPermissions();

                if (hasPermissions) {
                    // Redirect to home if user is in auth group or at root index
                    if (inAuthGroup || segs.length === 0 || (segs.length === 1 && segs[0] === 'index')) {
                        console.log('➡️ [AuthGate] Authenticated - Redirecting to Home');
                        router.replace('/(tabs)/home');
                    }
                } else {
                    // 🕊️ RELAXED: Don't force redirect to permissions if authenticated. 
                    // Let the user decide from the home screen or first-time setup.
                    if (segs.length === 0 || (segs.length === 1 && (segs[0] === 'index' || segs[0] === '(auth)'))) {
                        console.log('➡️ [AuthGate] Permissions screen suggested');
                        router.replace('/(auth)/permissions');
                    }
                }
            } else {
                // User not logged in - Only redirect if we are not already in (auth)
                if (!inAuthGroup) {
                    console.log('➡️ [AuthGate] Unauthenticated - Redirecting to Login');
                    router.replace('/(auth)/login');
                }
            }
        };

        checkFlow();
    }, [isReady, isAuthenticated, segments]);

    // AppState and Session Management
    useEffect(() => {
        if (!isReady) return;

        const subscription = AppState.addEventListener('change', async (nextAppState) => {
            if (nextAppState === 'active') {
                // Re-check state when app comes back
                // (Optional: can trigger a state refresh here)
            } else if (nextAppState === 'background' || nextAppState === 'inactive') {
                emitLocationUpdate({ status: 'OFFLINE', timestamp: Date.now() });
                console.log('📱 App moved to background - tracking continues');
            }

        });

        return () => subscription.remove();
    }, [isReady]);

    if (!isReady) {
        return null;
    }

    return (
        <SafeAreaProvider>
            <QueryClientProvider client={queryClient}>
                <ThemeProvider>
                    <AlertProvider>
                        <RootLayoutContent isReady={isReady} />
                    </AlertProvider>
                </ThemeProvider>
            </QueryClientProvider>
        </SafeAreaProvider>
    );
}
