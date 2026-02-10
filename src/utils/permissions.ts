import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import { Alert, Linking, Platform } from 'react-native';


export const checkLocationPermissions = async () => {
    try {
        const { status: fgStatus } = await Location.getForegroundPermissionsAsync();
        const { status: bgStatus } = await Location.getBackgroundPermissionsAsync();


        return fgStatus === 'granted' && bgStatus === 'granted';
    } catch (error) {
        console.error('Error checking permissions:', error);
        return false;
    }
};


export const requestLocationPermissionOnce = async () => {
    try {
        // 1. Request Foreground Permission
        const { status: fgStatus } = await Location.requestForegroundPermissionsAsync();

        if (fgStatus !== 'granted') {
            return false;
        }

        // 2. Request GPS/Location Services (Android only check)
        if (Platform.OS === 'android') {
            const enabled = await Location.hasServicesEnabledAsync();
            if (!enabled) {
                try {
                    await Location.enableNetworkProviderAsync();
                } catch (e) {
                    console.warn('GPS not enabled');
                }
            }
        }

        // 3. Request Background Permission
        const { status: bgStatus } = await Location.requestBackgroundPermissionsAsync();
        return bgStatus === 'granted';
    } catch (error) {
        console.error('Permission Request Error:', error);
        return false;
    }
};

/**
 * Requests Camera permission.
 */
export const requestCameraPermission = async () => {
    try {
        const { status } = await Location.requestForegroundPermissionsAsync(); // Still using Location as a proxy for foreground for now if needed, but let's use actual ones
        // Actually, we should use expo-image-picker for camera and gallery
        const { status: cameraStatus } = await ImagePicker.requestCameraPermissionsAsync();
        return cameraStatus === 'granted';
    } catch (e) {
        return false;
    }
};

/**
 * Requests Gallery (Media Library) permission.
 */
export const requestGalleryPermission = async () => {
    try {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        return status === 'granted';
    } catch (e) {
        return false;
    }
};

/**
 * Helper to show consistent permission alerts.
 */
const showPermissionAlert = (message: string, isSettings = false) => {
    Alert.alert(
        'Permission Required',
        message,
        isSettings
            ? [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Open Settings', onPress: () => Linking.openSettings() }
            ]
            : [{ text: 'OK' }]
    );
};

/**
 * Light-weight check for periodic polling.
 * Returns { valid: boolean, reason?: string }
 */
export const validateLocationState = async () => {
    try {
        const { status: fgStatus } = await Location.getForegroundPermissionsAsync();
        if (fgStatus !== 'granted') return { valid: false, reason: 'PERMISSION_DENIED' };

        const { status: bgStatus } = await Location.getBackgroundPermissionsAsync();
        if (bgStatus !== 'granted') return { valid: false, reason: 'BACKGROUND_DENIED' };

        const enabled = await Location.hasServicesEnabledAsync();
        if (!enabled) return { valid: false, reason: 'GPS_DISABLED' };

        return { valid: true };
    } catch (error) {
        return { valid: false, reason: 'CHECK_FAILED' };
    }
};
