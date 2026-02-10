import { useState, useEffect, useRef } from 'react';
import { authStore } from '../store/auth.store';
import { initDB } from '../services/db';
import { connectSocket } from '../services/socket.service';
import { seedJan21Data } from '../services/seed';

/**
 * Hook to handle app initialization logic
 * Initializes auth, database, socket connection, and seeds data
 */
export const useAppInitialization = () => {
    const initialized = useRef(false);
    const [isReady, setIsReady] = useState(false);

    useEffect(() => {
        if (initialized.current) return;
        initialized.current = true;

        const prepare = async () => {
            console.log("🔥 App mounted");
            try {
                await Promise.all([
                    authStore.init(),
                    initDB(),
                ]);
                await seedJan21Data();
                connectSocket();
            } catch (e) {
                console.error('Initialization error:', e);
            } finally {
                setIsReady(true);
            }
        };

        prepare();
    }, []);

    return { isReady };
};
