import { Alert } from 'react-native';
import * as Location from 'expo-location';
import { BACKGROUND_LOCATION_TASK } from './background.task';


export const LOCATION_TASK_NAME = BACKGROUND_LOCATION_TASK;

/**
 * Check if GPS services are enabled on the device
 */
export async function checkGPSServices(): Promise<boolean> {
    const enabled = await Location.hasServicesEnabledAsync();
    if (!enabled) {
        Alert.alert(
            "Location Off",
            "Please enable GPS to continue tracking. High accuracy mode is recommended.",
            [{ text: "OK" }]
        );
        return false;
    }
    return true;
}

export async function startBackgroundTracking(silent = false) {
    // 1. Check GPS Services
    const enabled = await Location.hasServicesEnabledAsync();
    if (!enabled) {
        if (!silent) {
            Alert.alert("Location Off", "Please enable GPS to continue tracking.");
        }
        return false;
    }

    // 2. Check Permissions
    const fg = await Location.getForegroundPermissionsAsync();
    const bg = await Location.getBackgroundPermissionsAsync();

    if (fg.status !== 'granted' || bg.status !== 'granted') {
        if (!silent) {
            Alert.alert("Location Required", "Please set Location to 'Allow all the time' in settings.");
        }
        return false;
    }

    // 3. Start background location updates
    const isRunning = await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK_NAME);
    if (isRunning) return true;

    try {
        await Location.startLocationUpdatesAsync(LOCATION_TASK_NAME, {
            accuracy: Location.Accuracy.BestForNavigation,
            timeInterval: 5000,
            distanceInterval: 10,
            showsBackgroundLocationIndicator: true,
            foregroundService: {
                notificationTitle: '📍 Tracker Running',
                notificationBody: 'Your location is being tracked reliably.',
                notificationColor: '#00D09C',
            },
        });
        return true;
    } catch (error) {
        console.error('Failed to start tracking:', error);
        return false;
    }
}

/**
 * Stop background tracking
 */
export async function stopBackgroundTracking() {
    const isRunning = await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK_NAME);
    if (isRunning) {
        await Location.stopLocationUpdatesAsync(LOCATION_TASK_NAME);
        console.log(' Background tracking stopped');
    }
}

/**
 * Check if background tracking is currently active
 */
export async function isBackgroundTrackingActive(): Promise<boolean> {
    try {
        return await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK_NAME);
    } catch (error) {
        console.error(' Failed to check tracking status:', error);
        return false;
    }
}
