import api from '../services/api.service';
import { ENDPOINTS } from '../constants/api';
import type { LocationPoint } from '../types/location';

export const saveLocation = async (location: LocationPoint): Promise<void> => {
    await api.post(ENDPOINTS.LOCATION_SAVE, {
        latitude: location.latitude,
        longitude: location.longitude,
        speed: location.speed,
        timestamp: location.timestamp,
        heading: location.heading,
        accuracy: location.accuracy
    });
};

export const getLocationHistory = async (date: string): Promise<LocationPoint[]> => {
    const response = await api.get(`${ENDPOINTS.LOCATION_HISTORY}/${date}`);
    return response.data;
};
