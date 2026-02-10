import { Alert } from 'react-native';
import { useLocationGuard } from './useLocationGuard';
import { startBackgroundTracking, stopBackgroundTracking } from '../services/location.service';

/**
 * Hook to manage location tracking with guard functionality
 * Handles pausing and resuming tracking when location access changes
 */
export const useLocationTracking = (isReady: boolean, isAuthenticated: boolean) => {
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
};
