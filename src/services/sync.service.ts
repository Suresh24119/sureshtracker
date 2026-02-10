import api from './api.service';
import { getUnsyncedLocations, markLocationsAsSynced } from './db';
import { emitLocationUpdate } from './socket.service';
import { ENDPOINTS } from '../constants/api';

/**
 * Syncs unsynced local locations to the server.
 */
export async function syncLocationsToServer() {
    try {
        const locations = await getUnsyncedLocations();
        if (locations.length === 0) return;

        console.log(`📡 Background Syncing ${locations.length} points...`);

        for (const loc of locations) {
            try {
                await api.post(ENDPOINTS.LOCATION_SAVE, {
                    latitude: loc.latitude,
                    longitude: loc.longitude,
                    speed: loc.speed,
                    timestamp: loc.timestamp
                });

                // Emit for real-time dashboard visualization
                emitLocationUpdate({
                    latitude: loc.latitude,
                    longitude: loc.longitude,
                    speed: loc.speed,
                    timestamp: loc.timestamp
                });

                await markLocationsAsSynced([loc.id]);
            } catch (err: any) {
                console.error('Point sync failed:', err.message);
                break; // Stop syncing if server is unreachable
            }
        }
    } catch (error) {
        console.error('Background sync process error:', error);
    }
}
