/**
 * Central export file for all custom hooks
 * Organized by category for better maintainability
 */

// App-level hooks
export * from './app';

// Authentication hooks
export * from './auth';

// Feature hooks
export * from './features';

// Location hooks
export * from './location';

// UI hooks
export * from './ui';

// Legacy direct exports (for backward compatibility)
// These can be removed once all imports are updated to use categorized imports
export { useAppInitialization } from './useAppInitialization';
export { useAuthNavigation } from './useAuthNavigation';
export { useAppStateManager } from './useAppStateManager';
export { useLocationTracking } from './useLocationTracking';
export { useLocationGuard } from './useLocationGuard';
export { useProfile } from './useProfile';
export { useCompanyInfo } from './useCompanyInfo';
export { useUserInfo } from './useUserInfo';
export { useLogin } from './useLogin';
export { useForgotPassword } from './useForgotPassword';
export { usePermissions } from './usePermissions';
export { useHomeData } from './useHomeData';
export { useAttendance } from './useAttendance';
export { useAttendanceDetail } from './useAttendanceDetail';
export { useAddExpense } from './useAddExpense';
export { useExpenseDetail } from './useExpenseDetail';
export { useExpenseHistory } from './useExpenseHistory';
export { useTimeline } from './useTimeline';
export { useLiveLocation } from './useLiveLocation';
export { useBackgroundTask } from './useBackgroundTask';
export { useSync } from './useSync';
export { useTheme } from './useTheme';
export { useResponsive } from './useResponsive';


