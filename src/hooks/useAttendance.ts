import { useState, useEffect, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import dayjs from 'dayjs';
import * as Location from "expo-location";
import * as ImagePicker from "expo-image-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import attendanceService from '../services/attendance.service';
import { useAuthStore } from '../store/auth.store';
import { useAlert } from '../context/AlertContext';
import { useBackgroundTask } from '../hooks/useBackgroundTask';
import { mediaRepository } from '../repositories/media.repository';

const ATTENDANCE_INTENT_KEY = 'pending_attendance_intent';

export interface AttendanceRecord {
    _id: string;
    date: string;
    startTime: string;
    endTime: string | null;
    status: 'active' | 'completed';
    totalDuration?: number;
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
}

export const useAttendance = () => {
    const { token } = useAuthStore();
    const { showAlert } = useAlert();
    const { isTracking, toggleTracking } = useBackgroundTask();

    const [refreshing, setRefreshing] = useState(false);
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [checkInTime, setCheckInTime] = useState<string | null>(null);
    const [checkOutTime, setCheckOutTime] = useState<string | null>(null);
    const [activeSession, setActiveSession] = useState<any>(null);
    const [lastTodaySession, setLastTodaySession] = useState<any>(null);
    const [btnLoading, setBtnLoading] = useState(false);
    const [isSessionActive, setIsSessionActive] = useState(false);

    const { data: history = [], isLoading: loading, refetch: loadData } = useQuery({
        queryKey: ['attendanceHistory'],
        enabled: !!token,
        queryFn: async () => {
            return await attendanceService.fetchHistory(20);
        }
    });

    // Update session states when history changes
    useEffect(() => {
        if (!loading && history) {
            const active = history.find((s: any) => s.status === 'active');
            if (active) {
                setIsSessionActive(true);
                setActiveSession(active);
                setLastTodaySession(null);
                setCheckInTime(dayjs(active.startTime).format("hh:mm A"));
                setCheckOutTime(null);
            } else {
                setIsSessionActive(false);
                setActiveSession(null);
                const today = dayjs().format("YYYY-MM-DD");
                const lastToday = history.find((s: any) => s.date === today && s.status === 'completed');

                if (lastToday) {
                    setLastTodaySession(lastToday);
                    setCheckInTime(dayjs(lastToday.startTime).format("hh:mm A"));
                    setCheckOutTime(dayjs(lastToday.endTime).format("hh:mm A"));
                } else {
                    setLastTodaySession(null);
                    setCheckInTime(null);
                    setCheckOutTime(null);
                }
            }
        }
    }, [history, loading]);

    // Recovery Logic
    useEffect(() => {
        const recoverAttendance = async () => {
            try {
                const recoveredUri = await mediaRepository.handlePendingResult();
                if (recoveredUri) {
                    const intent = await AsyncStorage.getItem(ATTENDANCE_INTENT_KEY);
                    const savedLocationStr = await AsyncStorage.getItem('pending_location');
                    const savedLocation = savedLocationStr ? JSON.parse(savedLocationStr) : null;

                    if (intent === 'check-in') {
                        await handleCheckInFromUri(recoveredUri, savedLocation);
                    } else if (intent === 'check-out') {
                        await handleCheckOutFromUri(recoveredUri, savedLocation);
                    }
                }
                await mediaRepository.resumeTrackingIfSuspended();
            } catch (e) {
                console.error('❌ [Attendance] Recovery failed:', e);
            } finally {
                await AsyncStorage.removeItem(ATTENDANCE_INTENT_KEY);
                await AsyncStorage.removeItem('pending_location');
            }
        };

        if (!loading) recoverAttendance();
    }, [loading]);

    const handleCheckInFromUri = async (selfieUri: string, location: any = null) => {
        try {
            setBtnLoading(true);
            const session = await attendanceService.checkIn(selfieUri);
            setCheckInTime(dayjs(session.startTime).format("hh:mm A"));
            setActiveSession(session);
            setIsSessionActive(true);
            setTimeout(() => toggleTracking(true).catch(e => { }), 1000);
            showAlert("Recovered", "Check-in completed successfully!", "success");
            await loadData();
        } catch (e) {
            showAlert("Error", "Check-in recovery failed.", "error");
        } finally {
            setBtnLoading(false);
        }
    };

    const handleCheckOutFromUri = async (selfieUri: string, location: any = null) => {
        try {
            setBtnLoading(true);
            const session = await attendanceService.checkOut("USER_MANUAL", selfieUri);
            setCheckOutTime(dayjs(session.endTime).format("hh:mm A"));
            setLastTodaySession(session);
            setActiveSession(null);
            setIsSessionActive(false);
            await toggleTracking(false);
            showAlert("Recovered", "Check-out completed successfully!", "success");
            await loadData();
        } catch (e) {
            showAlert("Error", "Check-out recovery failed.", "error");
        } finally {
            setBtnLoading(false);
        }
    };

    const getCurrentLocation = async () => {
        try {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                showAlert("Permission Denied", "Location permission is required for attendance tracking.", "warning");
                return null;
            }

            const location = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.Balanced
            });

            const { latitude, longitude } = location.coords;
            try {
                const addressResult = await Location.reverseGeocodeAsync({ latitude, longitude });
                const addr = addressResult[0];
                return {
                    latitude,
                    longitude,
                    address: addr ? `${addr.name || ''}, ${addr.city || ''}` : undefined
                };
            } catch {
                return { latitude, longitude };
            }
        } catch (error) {
            console.error("Location Error:", error);
            return null;
        }
    };

    const handleCheckIn = async () => {
        if (isSessionActive) {
            showAlert("Process Active", "You already have a session in progress.", "warning");
            return;
        }

        try {
            setBtnLoading(true);
            const location = await getCurrentLocation();
            if (!location) return;

            await AsyncStorage.setItem(ATTENDANCE_INTENT_KEY, 'check-in');
            await AsyncStorage.setItem('pending_location', JSON.stringify(location));

            const selfieUri = await mediaRepository.captureImage('camera', {
                cameraType: ImagePicker.CameraType.front,
                allowsEditing: false,
                quality: 0.1,
                base64: false,
            });

            if (!selfieUri) {
                await AsyncStorage.removeItem(ATTENDANCE_INTENT_KEY);
                await AsyncStorage.removeItem('pending_location');
                return;
            }

            const session = await attendanceService.checkIn(selfieUri);
            await AsyncStorage.removeItem(ATTENDANCE_INTENT_KEY);
            await AsyncStorage.removeItem('pending_location');

            setCheckInTime(dayjs(session.startTime).format("hh:mm A"));
            setActiveSession(session);
            setIsSessionActive(true);

            setTimeout(() => {
                toggleTracking(true).catch(e => console.log('Post-checkin tracking error:', e));
            }, 1500);

            showAlert("Success", `Checked in successfully!`, "success");
            await loadData();
        } catch (error) {
            showAlert("Error", "Check-in failed. Please try again.", "error");
        } finally {
            setBtnLoading(false);
        }
    };

    const handleCheckOut = async () => {
        if (!isSessionActive) {
            showAlert("Not Checked In", "You don't have an active session to close.", "warning");
            return;
        }

        try {
            setBtnLoading(true);
            const location = await getCurrentLocation();
            if (!location) return;

            await AsyncStorage.setItem(ATTENDANCE_INTENT_KEY, 'check-out');
            await AsyncStorage.setItem('pending_location', JSON.stringify(location));

            const selfieUri = await mediaRepository.captureImage('camera', {
                cameraType: ImagePicker.CameraType.front,
                allowsEditing: false,
                quality: 0.1,
                base64: false,
            });

            if (!selfieUri) {
                await AsyncStorage.removeItem(ATTENDANCE_INTENT_KEY);
                await AsyncStorage.removeItem('pending_location');
                return;
            }

            const session = await attendanceService.checkOut("USER_MANUAL", selfieUri);
            await AsyncStorage.removeItem(ATTENDANCE_INTENT_KEY);
            await AsyncStorage.removeItem('pending_location');

            setCheckOutTime(dayjs(session.endTime).format("hh:mm A"));
            setLastTodaySession(session);
            setActiveSession(null);
            setIsSessionActive(false);

            await toggleTracking(false);

            showAlert("Success", "Checked out successfully!", "success");
            await loadData();
        } catch (error) {
            showAlert("Error", "Check-out failed. Please try again.", "error");
            setTimeout(() => {
                toggleTracking(true).catch(e => { });
            }, 1000);
        } finally {
            setBtnLoading(false);
        }
    };

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await loadData();
        setRefreshing(false);
    }, [loadData]);

    const groupedHistory = history.reduce((acc: Record<string, AttendanceRecord[]>, curr: AttendanceRecord) => {
        if (!acc[curr.date]) acc[curr.date] = [];
        acc[curr.date].push(curr);
        return acc;
    }, {} as Record<string, AttendanceRecord[]>);

    const sortedHistory = (Object.entries(groupedHistory) as [string, AttendanceRecord[]][]).sort((a, b) => b[0].localeCompare(a[0]));

    return {
        history: sortedHistory,
        loading,
        refreshing,
        onRefresh,
        checkInTime,
        checkOutTime,
        activeSession,
        lastTodaySession,
        isSessionActive,
        btnLoading,
        handleCheckIn,
        handleCheckOut,
        selectedImage,
        setSelectedImage,
        isTracking
    };
};
