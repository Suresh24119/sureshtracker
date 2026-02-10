import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import attendanceService from '../services/attendance.service';
import { useAuthStore } from '../store/auth.store';
import { getFullUrl } from '../utils/image.utils';

export const useAttendanceDetail = () => {
    const { date } = useLocalSearchParams();
    const { token } = useAuthStore();
    const [modalVisible, setModalVisible] = useState(false);
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [refreshing, setRefreshing] = useState(false);

    const { data: sessions = [], isLoading: loading, refetch: loadSessions } = useQuery({
        queryKey: ['attendanceDetail', date],
        enabled: !!token && !!date,
        queryFn: async () => {
            return await attendanceService.getAttendanceByDate(date as string);
        }
    });

    const onRefresh = async () => {
        setRefreshing(true);
        await loadSessions();
        setRefreshing(false);
    };

    const handleViewImage = (path?: string) => {
        if (!path) return;
        setSelectedImage(getFullUrl(path));
        setModalVisible(true);
    };

    return {
        date: date as string,
        sessions,
        loading,
        refreshing,
        onRefresh,
        modalVisible,
        setModalVisible,
        selectedImage,
        handleViewImage
    };
};
