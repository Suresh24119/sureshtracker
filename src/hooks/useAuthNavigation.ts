import { useEffect } from 'react';
import { useRouter, useSegments } from 'expo-router';
import { useAuthStore } from '../store/auth.store';

/**
 * Hook to handle authentication-based navigation
 * Redirects users based on auth state and location permissions
 */
export const useAuthNavigation = (isReady: boolean) => {
    const router = useRouter();
    const segments = useSegments();
    const token = useAuthStore((state) => state.token);
    const isAuthenticated = !!token;

    useEffect(() => {
        if (!isReady) return;

        const checkFlow = async () => {
            const segs = segments as any;
            const currentGroup = segs[0];
            const inAuthGroup = currentGroup === '(auth)';

            if (isAuthenticated) {
                // User is logged in, check permissions
                const { checkLocationPermissions } = require('../utils/permissions');
                const hasPermissions = await checkLocationPermissions();

                if (hasPermissions) {
                    // Redirect to home if user is in auth group or at root index
                    if (inAuthGroup || segs.length === 0 || (segs.length === 1 && segs[0] === 'index')) {
                        console.log('➡️ [AuthGate] Authenticated - Redirecting to Home');
                        router.replace('/(tabs)/home');
                    }
                } else {
                    // Don't force redirect to permissions if authenticated
                    // Let the user decide from the home screen or first-time setup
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

    return { isAuthenticated };
};
