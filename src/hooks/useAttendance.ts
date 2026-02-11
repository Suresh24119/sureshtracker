
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { mediaRepository } from '../repositories/media.repository';
import { useBackgroundTask } from './useBackgroundTask';
import dayjs from 'dayjs';
import {
    checkIn,
    checkOut,
    getMonthlyAttendance,
    getAttendanceHistory,
    getAttendanceByDate
} from '../api/attendance';
import type { AttendanceSession, MonthlyAttendanceParams } from '../types/attendance';

export const useAttendance = (
    monthlyParams?: MonthlyAttendanceParams,
    dateParams?: string
) => {
    const queryClient = useQueryClient();
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const { isTracking } = useBackgroundTask();
    const today = dayjs().format('YYYY-MM-DD');

    // Queries
    const monthlyAttendanceQuery = useQuery({
        queryKey: ['attendance', 'monthly', monthlyParams?.month, monthlyParams?.year],
        queryFn: () => getMonthlyAttendance(monthlyParams!),
        enabled: !!monthlyParams,
    });

    const attendanceHistoryQuery = useQuery({
        queryKey: ['attendance', 'history'],
        queryFn: async () => {
            const data = await getAttendanceHistory();
            // Data is expected to be AttendanceSession[]
            // We need to group it by date for the screen: [date, sessions][]
            if (Array.isArray(data)) {
                const groups: Record<string, AttendanceSession[]> = {};
                data.forEach(session => {
                    if (!groups[session.date]) groups[session.date] = [];
                    groups[session.date].push(session);
                });
                // Sort dates descending
                return Object.entries(groups).sort((a, b) => dayjs(b[0]).unix() - dayjs(a[0]).unix());
            }
            // If already grouped object
            return Object.entries(data).sort((a, b) => dayjs(b[0]).unix() - dayjs(a[0]).unix());
        },
    });

    // We also need today's sessions to determine status
    const todayAttendanceQuery = useQuery({
        queryKey: ['attendance', 'date', today],
        queryFn: () => getAttendanceByDate(today),
    });

    const attendanceByDateQuery = useQuery({
        queryKey: ['attendance', 'date', dateParams],
        queryFn: () => getAttendanceByDate(dateParams!),
        enabled: !!dateParams,
    });

    // Derived State
    const history = attendanceHistoryQuery.data || [];
    const todaySessions = todayAttendanceQuery.data || [];

    const activeSession = todaySessions.find((s: AttendanceSession) => s.status === 'active');
    // Sort logic: chronological
    const sortedToday = [...todaySessions].sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
    const lastTodaySession = sortedToday.length > 0 ? sortedToday[sortedToday.length - 1] : undefined;

    const isSessionActive = !!activeSession;
    const checkInTime = isSessionActive ? activeSession?.startTime : (lastTodaySession?.startTime);
    const checkOutTime = lastTodaySession?.endTime;

    // Mutations
    const checkInMutation = useMutation({
        mutationFn: async (imageUri?: string) => {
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

            const latitude = location?.coords?.latitude || 0;
            const longitude = location?.coords?.longitude || 0;

            const formData = mediaRepository.prepareFormData(imageUri, 'selfie', {
                latitude,
                longitude,
                address: location?.coords ? (await Location.reverseGeocodeAsync(location.coords).then(res => res[0]?.name || res[0]?.street || 'Selfie-verified start').catch(() => 'Selfie-verified start')) : 'Selfie-verified start'
            });

            console.log(` [Attendance] Sending check-in payload: ${imageUri ? 'WITH SELFIE' : 'NO SELFIE'}`);
            const session = await checkIn(formData);

            if (session?._id) {
                await AsyncStorage.setItem('active_session_id', session._id);
            }
            return session;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['attendance'] });
        },
    });

    const checkOutMutation = useMutation({
        mutationFn: async ({ reason = 'USER_MANUAL', imageUri }: { reason?: string, imageUri?: string }) => {
            const location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }).catch(() => null)
                || await Location.getLastKnownPositionAsync().catch(() => null);

            const address = location?.coords ? (await Location.reverseGeocodeAsync(location.coords).then(res => res[0]?.name || res[0]?.street || 'Self-checkout').catch(() => 'Self-checkout')) : 'Self-checkout';

            const formData = mediaRepository.prepareFormData(imageUri, 'selfie', {
                latitude: location?.coords?.latitude || 0,
                longitude: location?.coords?.longitude || 0,
                address,
                reason
            });

            const session = await checkOut(formData);
            await AsyncStorage.removeItem('active_session_id');
            return session;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['attendance'] });
        },
    });

    return {
        // Data
        history,
        loading: attendanceHistoryQuery.isLoading || todayAttendanceQuery.isLoading,
        refreshing: attendanceHistoryQuery.isRefetching || todayAttendanceQuery.isRefetching,

        // Today Status
        checkInTime,
        checkOutTime,
        activeSession,
        lastTodaySession,
        isSessionActive,

        // UI Components
        btnLoading: checkInMutation.isPending || checkOutMutation.isPending,
        selectedImage,
        setSelectedImage,
        isTracking,

        // Actions
        onRefresh: () => {
            attendanceHistoryQuery.refetch();
            todayAttendanceQuery.refetch();
            if (dateParams) attendanceByDateQuery.refetch();
            if (monthlyParams) monthlyAttendanceQuery.refetch();
        },
        handleCheckIn: (uri?: string) => checkInMutation.mutate(uri),
        handleCheckOut: (uri?: string, reason?: string) => checkOutMutation.mutate({ imageUri: uri, reason }),

        // Exposed Queries/Mutations for custom use
        monthlyAttendanceQuery,
        attendanceHistoryQuery,
        attendanceByDateQuery,
        checkInMutation,
        checkOutMutation,
    };
};
