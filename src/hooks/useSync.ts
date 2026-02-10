import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../services/api.service';
import { getUnsyncedLocations, markLocationsAsSynced } from '../services/db';
import { emitLocationUpdate } from '../services/socket.service';
import { ENDPOINTS } from '../constants/api';

export const useSync = () => {
    const queryClient = useQueryClient();

    const syncMutation = useMutation({
        mutationFn: async () => {
            const locations = await getUnsyncedLocations();
            if (locations.length === 0) return;

            console.log(`Syncing ${locations.length} points to server...`);

            // Upload to backend
            for (const loc of locations) {
                await api.post(ENDPOINTS.LOCATION_SAVE, {
                    latitude: loc.latitude,
                    longitude: loc.longitude,
                    speed: loc.speed,
                    timestamp: loc.timestamp
                });

                // Also emit via socket for real-time visualization
                emitLocationUpdate({
                    latitude: loc.latitude,
                    longitude: loc.longitude,
                    speed: loc.speed,
                    timestamp: loc.timestamp
                });
            }

            // Mark as synced in local DB
            const ids = locations.map(l => l.id);
            await markLocationsAsSynced(ids);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['locations'] });
        },
        onError: (error) => {
            console.error('Sync failed:', error);
        }
    });

    return {
        sync: syncMutation.mutate,
        isSyncing: syncMutation.isPending
    };
};
