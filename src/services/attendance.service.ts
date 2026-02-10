import api from './api.service';
import { ENDPOINTS } from '../constants/api';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getMimeType, getFilename } from '../utils/file.utils';
import { mediaRepository } from '../repositories/media.repository';

export interface AttendanceSession {
    _id: string;
    startTime: string;
    endTime: string | null;
    date: string;
    time?: string;
    status: 'active' | 'completed';
    startSelfie?: string;
    endSelfie?: string;
    startLocation?: {
        latitude: number;
        longitude: number;
        address?: string;
    };
    endLocation?: {
        latitude: number;
        longitude: number;
        address?: string;
    };
    totalDuration?: number;
    totalDistance?: number;
}

export const attendanceService = {
    /**
     * Checks in the user automatically using current location.
     */
    checkIn: async (imageUri?: string): Promise<AttendanceSession> => {
        try {
            console.log(' [Attendance] Attempting to acquire location for check-in...');

            // 1. Try to get current position with a reasonable timeout
            let location = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.Balanced,
            }).catch(() => null);

            // 2. Fallback to last known position if current is unavailable
            if (!location) {
                console.warn(' [Attendance] Fresh location unavailable, trying last known...');
                location = await Location.getLastKnownPositionAsync();
            }

            // 3. Prepare coordinates (defensive check)
            const latitude = location?.coords?.latitude || 0;
            const longitude = location?.coords?.longitude || 0;

            if (latitude === 0 && longitude === 0) {
                console.warn(' [Attendance] Could not acquire any location. Checking in with 0,0');
            }

            const formData = mediaRepository.prepareFormData(imageUri, 'selfie', {
                latitude,
                longitude,
                address: location?.address || 'Selfie-verified start'
            });

            console.log(` [Attendance] Sending check-in payload: ${imageUri ? 'WITH SELFIE' : 'NO SELFIE'}`);
            const res = await api.post(ENDPOINTS.CHECK_IN, formData);


            // Persist sessionId for background tasks to access after app kill
            if (res.data?.data?._id) {
                await AsyncStorage.setItem('active_session_id', res.data.data._id);
            }

            return res.data.data;
        } catch (err) {
            console.error(' Check-in failed:', err);
            throw err;
        }
    },

    /**
     * Checks out the user (Auto check-out).
     */
    checkOut: async (reason: string = 'USER_MANUAL', imageUri?: string): Promise<AttendanceSession> => {
        try {
            const location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }).catch(() => null)
                || await Location.getLastKnownPositionAsync().catch(() => null);

            const formData = mediaRepository.prepareFormData(imageUri, 'selfie', {
                latitude: location?.coords?.latitude || 0,
                longitude: location?.coords?.longitude || 0,
                address: (location as any)?.address || 'Self-checkout',
                reason
            });

            const res = await api.post(ENDPOINTS.CHECK_OUT, formData);

            await AsyncStorage.removeItem('active_session_id');

            return res.data.data;
        } catch (err) {
            console.error(' Check-out failed:', err);
            throw err;
        }
    },

    /**
     * Fetch monthly attendance summary.
     */
    getMonthlyAttendance: async (month: number, year: number): Promise<Record<string, string>> => {
        try {
            const res = await api.get(ENDPOINTS.ATTENDANCE_MONTHLY, {
                params: { month, year }
            });
            return res.data.data;
        } catch (err) {
            console.error(' Failed to fetch monthly attendance:', err);
            throw err;
        }
    },

    /**
     * Fetch attendance history for the user.
     */
    fetchHistory: async (limit: number = 50): Promise<AttendanceSession[]> => {
        try {
            const res = await api.get(`${ENDPOINTS.ATTENDANCE}?limit=${limit}`);
            return res.data.data;
        } catch (err) {
            console.error(' Failed to fetch attendance history:', err);
            throw err;
        }
    },

    /**
     * Fetch attendance for a specific date.
     */
    getAttendanceByDate: async (date: string): Promise<AttendanceSession[]> => {
        try {
            const res = await api.get(`${ENDPOINTS.ATTENDANCE}/by-date/${date}`);
            return res.data.data;
        } catch (err) {
            console.error(` Failed to fetch attendance for date ${date}:`, err);
            throw err;
        }
    },

    /**
     * Fetch attendance overview list (summary + daily list).
     */
    getAttendanceOverview: async (month: number, year: number) => {
        try {
            const res = await api.get(ENDPOINTS.ATTENDANCE_LIST, {
                params: { month, year }
            });
            return res.data; // Assuming return data structure matches the user's provided sample
        } catch (err) {
            console.error(' Failed to fetch attendance overview:', err);
            throw err;
        }
    }
};


export default attendanceService;
