import React from 'react';
// Import background services (side effects)
import '../src/services/background.task';
import '../src/services/location.service';

// Import custom hooks
import { useAppInitialization } from '../src/hooks/useAppInitialization';
import { useAuthNavigation } from '../src/hooks/useAuthNavigation';
import { useAppStateManager } from '../src/hooks/useAppStateManager';
import { useLocationTracking } from '../src/hooks/useLocationTracking';

// Import components
import { AppProviders } from '../src/components/Layout/AppProviders';
import { NavigationStack } from '../src/components/Layout/NavigationStack';

/**
 * Root Layout Component
 * Orchestrates app initialization, authentication flow, and navigation
 */
export default function RootLayout() {
    // Initialize app (auth, database, socket, seeding)
    const { isReady } = useAppInitialization();

    // Handle authentication-based navigation
    const { isAuthenticated } = useAuthNavigation(isReady);

    // Manage app state changes (background/foreground)
    useAppStateManager(isReady);

    // Handle location tracking with guards
    useLocationTracking(isReady, isAuthenticated);

    // Don't render until app is ready
    if (!isReady) {
        return null;
    }

    return (
        <AppProviders>
            <NavigationStack isReady={isReady} />
        </AppProviders>
    );
}
