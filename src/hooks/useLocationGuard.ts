import { useEffect, useRef } from 'react';
import { validateLocationState } from '../utils/permissions';

/**
 * A hook that monitors location/GPS status and triggers Pause/Resume events.
 * It tracks state transitions to avoid redundant calls.
 */
export const useLocationGuard = ({ onPause, onResume }: { onPause: () => void, onResume: () => void }, isActive: boolean) => {
    const lastValid = useRef<boolean | null>(null);
    const intervalRef = useRef<NodeJS.Timeout | null>(null);

    const checkStatus = async () => {
        const result = await validateLocationState();
        const isValid = result.valid;

        // Transition detection
        if (lastValid.current === true && !isValid) {
            onPause();
        } else if (lastValid.current === false && isValid) {
            onResume();
        }

        lastValid.current = isValid;
    };

    useEffect(() => {
        if (!isActive) {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
                intervalRef.current = null;
            }
            return;
        }

        // 1. Initial baseline
        checkStatus();

        // 2. Periodic poll (every 5 seconds as requested)
        intervalRef.current = setInterval(checkStatus, 5000);

        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, [isActive]);
};
