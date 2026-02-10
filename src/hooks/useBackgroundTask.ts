import { useState, useEffect } from 'react';
import * as Location from 'expo-location';
import {
    LOCATION_TASK_NAME,
    startBackgroundTracking,
    stopBackgroundTracking,
    checkGPSServices // Added this
} from '../services/location.service';

export const useBackgroundTask = () => {
    const [isTracking, setIsTracking] = useState(false);

    useEffect(() => {
        const checkStatus = async () => {
            const hasStarted = await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK_NAME);
            setIsTracking(hasStarted);
        };
        checkStatus();

        // Check every 30 seconds if tracking is supposed to be on but GPS is off
        const interval = setInterval(async () => {
            const hasStarted = await Location.hasStartedLocationUpdatesAsync(LOCATION_TASK_NAME);
            if (hasStarted) {
                await checkGPSServices();
            }
        }, 30000);

        return () => clearInterval(interval);
    }, []);

    const toggleTracking = async (value: boolean) => {
        if (value) {
            const success = await startBackgroundTracking();
            if (success) setIsTracking(true);
            return success;
        } else {
            await stopBackgroundTracking();
            setIsTracking(false);
            return true;
        }
    };

    return { isTracking, toggleTracking };
};

export default useBackgroundTask;
