import * as TaskManager from 'expo-task-manager';
import * as ExpoLocation from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { insertLocation } from './db';
import { emitLocationUpdate } from './socket.service';
import api from './api.service';
import { ENDPOINTS } from '../constants/api';
import { authStore } from '../store/auth.store';

import * as Battery from 'expo-battery';

export const BACKGROUND_LOCATION_TASK = 'BACKGROUND_LOCATION_TASK';

// Track last heartbeat to avoid too many calls
let lastHeartbeatTime = 0;
const HEARTBEAT_THRESHOLD = 30000; // 30 seconds
const LOCATION_SYNC_INTERVAL = 300000; // 5 minutes (300,000 ms)
const LAST_SYNC_STORAGE_KEY = 'last_location_sync_time';

/**
 * Background Task Definition
 */
TaskManager.defineTask(BACKGROUND_LOCATION_TASK, async ({ data, error }: any) => {
    if (error) {
        console.error(' [BG Task] TaskManager error:', error);
        return;
    }

    if (!data) return;

    const { locations } = data as { locations: ExpoLocation.LocationObject[] };
    if (!locations || locations.length === 0) return;

    //  CHECK AUTH FIRST
    const auth = authStore.getAuth();
    const hasToken = !!auth.token;
    const userId = auth.user && 'id' in auth.user ? (auth.user as any).id : undefined;

    // Get persistent sessionId
    const sessionId = await AsyncStorage.getItem('active_session_id') || 'background_auto';

    // Get last sync time for throttling
    const lastSyncStr = await AsyncStorage.getItem(LAST_SYNC_STORAGE_KEY);
    let lastSyncTime = lastSyncStr ? parseInt(lastSyncStr, 10) : 0;

    // Get battery level once per batch to save energy
    let batteryLevel = -1;
    try {
        batteryLevel = await Battery.getBatteryLevelAsync();
    } catch (e) {
        console.warn(' [BG Task] Could not get battery level');
    }

    for (const location of locations) {
        const { latitude, longitude, speed, accuracy, heading } = location.coords;
        const timestamp = location.timestamp;

        try {
            // 1. Save to local SQLite (Offline Backup)
            await insertLocation(
                latitude,
                longitude,
                speed || 0,
                sessionId,
                accuracy || 0
            );

            const status = (speed || 0) > 1 ? ((speed || 0) > 8 ? 'MOVING' : 'WALKING') : 'STOPPED';
            const isMoving = status === 'MOVING' || status === 'WALKING';

            // 2. Immediate WebSocket Update - Always send real-time for live map
            emitLocationUpdate({
                userId,
                lat: latitude,
                lng: longitude,
                latitude, // keeping original for safety
                longitude, // keeping original for safety
                speed: speed || 0,
                heading: heading || 0,
                accuracy: accuracy || 0,
                battery: Math.round(batteryLevel * 100),
                status,
                timestamp,
                sessionId
            });

            // 3. API Sync if authenticated - Throttled for MOVING/WALKING
            if (hasToken) {
                const now = Date.now();
                const shouldSync = !isMoving || (now - lastSyncTime >= LOCATION_SYNC_INTERVAL);

                if (shouldSync) {
                    api.post(ENDPOINTS.LOCATION_SAVE, {
                        userId,
                        lat: latitude,
                        lng: longitude,
                        latitude, // compat
                        longitude, // compat
                        speed: speed || 0,
                        sessionId: sessionId === 'background_auto' ? undefined : sessionId,
                        timestamp,
                        battery: Math.round(batteryLevel * 100),
                        status
                    }).then(() => {
                        // Update last sync time only after success
                        lastSyncTime = Date.now();
                        AsyncStorage.setItem(LAST_SYNC_STORAGE_KEY, lastSyncTime.toString());
                    }).catch(err => {
                        if (err.response?.status === 429) {
                            console.log(' [BG Task] API Sync throttled by server');
                        } else {
                            console.warn(' [BG Task] API Sync failed:', err.message);
                        }
                    });
                }
            }

            console.log(` [BG Task] ${status} at ${latitude.toFixed(4)},${longitude.toFixed(4)} | Bat: ${Math.round(batteryLevel * 100)}%`);
        } catch (err) {
            console.error('[BG Task] Critical processing error:', err);
        }
    }

    //  Enhanced Heartbeat
    if (hasToken) {
        const now = Date.now();
        if (now - lastHeartbeatTime > HEARTBEAT_THRESHOLD) {
            lastHeartbeatTime = now;
            // Get last location for heartbeat
            const lastLoc = locations[locations.length - 1];
            api.post(ENDPOINTS.HEARTBEAT, {
                background: true,
                battery: Math.round(batteryLevel * 100),
                lat: lastLoc.coords.latitude,
                lng: lastLoc.coords.longitude
            })
                .then(() => console.log(' [BG Task] Heartbeat OK'))
                .catch(err => console.warn(' [BG Task] Heartbeat failed:', err.message));
        }
    }
});

/**
 * Check if background task is registered
 */
export const isBackgroundTaskRegistered = async (): Promise<boolean> => {
    const isRegistered = await TaskManager.isTaskRegisteredAsync(BACKGROUND_LOCATION_TASK);
    return isRegistered;
};

/**
 * Get background task status
 */
export const getBackgroundTaskStatus = async () => {
    try {
        const isRegistered = await TaskManager.isTaskRegisteredAsync(BACKGROUND_LOCATION_TASK);
        if (!isRegistered) {
            return { registered: false, running: false };
        }

        const hasStarted = await ExpoLocation.hasStartedLocationUpdatesAsync(BACKGROUND_LOCATION_TASK);
        return { registered: true, running: hasStarted };
    } catch (error) {
        console.error(' [BG Task] Failed to get status:', error);
        return { registered: false, running: false };
    }
};
