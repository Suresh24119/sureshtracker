import { useEffect } from 'react';
import { AppState } from 'react-native';
import { emitLocationUpdate } from '../services/socket.service';

/**
 * Hook to manage app state changes (background/foreground)
 * Handles location updates when app state changes
 */
export const useAppStateManager = (isReady: boolean) => {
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
};
