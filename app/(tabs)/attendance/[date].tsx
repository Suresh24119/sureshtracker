import React, { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, Image, Modal, Pressable, RefreshControl } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, MapPin, Clock, X, Calendar as CalendarIcon, Eye, Camera as CameraIcon } from 'lucide-react-native';
import dayjs from 'dayjs';
import { useTheme } from '../../../src/context/ThemeContext';
import attendanceService, { AttendanceSession } from '../../../src/services/attendance.service';
import { BASE_URL } from '../../../src/constants/config';
import { useAuthStore } from '../../../src/store/auth.store';
import { getFullUrl } from "../../../src/utils/image.utils";

export default function AttendanceDetailScreen() {
    const { date } = useLocalSearchParams();
    const router = useRouter();
    const { colors } = useTheme();
    const { token } = useAuthStore();
    const [modalVisible, setModalVisible] = useState(false);
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [refreshing, setRefreshing] = useState(false);

    const onRefresh = async () => {
        setRefreshing(true);
        await loadSessions();
        setRefreshing(false);
    };

    const { data: sessions = [], isLoading: loading, refetch: loadSessions } = useQuery({
        queryKey: ['attendanceDetail', date],
        enabled: !!token && !!date,
        queryFn: async () => {
            return await attendanceService.getAttendanceByDate(date as string);
        }
    });

    const handleViewImage = (path?: string) => {
        if (!path) return;
        setSelectedImage(getFullUrl(path));
        setModalVisible(true);
    };



    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <SafeAreaView edges={['top']} style={{ flex: 1 }}>

                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                        <ArrowLeft size={24} color={colors.text} />
                    </TouchableOpacity>
                    <View>
                        <Text style={[styles.headerTitle, { color: colors.text }]}>Attendance Details</Text>
                        <Text style={[styles.headerSubtitle, { color: colors.textMuted }]}>
                            {dayjs(date as string).format("DD MMMM YYYY")}
                        </Text>
                    </View>
                </View>

                {loading ? (
                    <View style={styles.centered}>
                        <ActivityIndicator size="large" color={colors.primary} />
                    </View>
                ) : (
                    <FlatList
                        data={sessions}
                        keyExtractor={(item) => item._id}
                        contentContainerStyle={styles.listContent}
                        refreshControl={
                            <RefreshControl
                                refreshing={refreshing}
                                onRefresh={onRefresh}
                                colors={[colors.primary]}
                                tintColor={colors.primary}
                            />
                        }
                        renderItem={({ item, index }) => (
                            <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                                <View style={styles.cardHeader}>
                                    <View style={[styles.sessionBadge, { backgroundColor: colors.primary + '15' }]}>
                                        <Text style={[styles.sessionText, { color: colors.primary }]}>Session {sessions.length - index}</Text>
                                    </View>
                                    <View style={[
                                        styles.statusBadge,
                                        { backgroundColor: item.status === 'completed' ? colors.success + '15' : colors.secondary + '15' }
                                    ]}>
                                        <Text style={[
                                            styles.statusText,
                                            { color: item.status === 'completed' ? colors.success : colors.secondary }
                                        ]}>
                                            {item.status === 'completed' ? 'DONE' : 'ACTIVE'}
                                        </Text>
                                    </View>
                                </View>

                                <View style={styles.timeRow}>
                                    {/* Check-In Block */}
                                    <View style={styles.timeBlock}>
                                        <View style={styles.timeInfo}>
                                            <Text style={[styles.timeLabel, { color: colors.textMuted }]}>Check-In Time</Text>
                                            <Text style={[styles.timeValue, { color: colors.text }]}>
                                                {dayjs(item.startTime).format("hh:mm A")}
                                            </Text>
                                        </View>

                                        {!!item.startSelfie ? (
                                            <TouchableOpacity
                                                style={[styles.viewBtn, { backgroundColor: colors.primary + '10' }]}
                                                onPress={() => item.startSelfie && handleViewImage(item.startSelfie)}
                                            >
                                                <Eye size={14} color={colors.primary} />
                                                <Text style={[styles.viewBtnText, { color: colors.primary }]}>View Selfie</Text>
                                            </TouchableOpacity>
                                        ) : (
                                            <View style={styles.noImageBadge}>
                                                <CameraIcon size={12} color={colors.textMuted} />
                                                <Text style={[styles.noImageText, { color: colors.textMuted }]}>No Image</Text>
                                            </View>
                                        )}

                                        {!!item.startLocation?.address && (
                                            <View style={styles.locationContainer}>
                                                <MapPin size={10} color={colors.textMuted} />
                                                <Text style={[styles.locationText, { color: colors.textMuted }]} numberOfLines={2}>
                                                    {item.startLocation.address}
                                                </Text>
                                            </View>
                                        )}
                                    </View>

                                    <View style={[styles.divider, { backgroundColor: colors.border }]} />

                                    {/* Check-Out Block */}
                                    <View style={styles.timeBlock}>
                                        <View style={styles.timeInfo}>
                                            <Text style={[styles.timeLabel, { color: colors.textMuted }]}>Check-Out Time</Text>
                                            <Text style={[styles.timeValue, { color: colors.text }]}>
                                                {item.endTime ? dayjs(item.endTime).format("hh:mm A") : "--:--"}
                                            </Text>
                                        </View>

                                        {item.endSelfie ? (
                                            <TouchableOpacity
                                                style={[styles.viewBtn, { backgroundColor: colors.primary + '10' }]}
                                                onPress={() => item.endSelfie && handleViewImage(item.endSelfie)}
                                            >
                                                <Eye size={14} color={colors.primary} />
                                                <Text style={[styles.viewBtnText, { color: colors.primary }]}>View Selfie</Text>
                                            </TouchableOpacity>
                                        ) : (
                                            <View style={styles.noImageBadge}>
                                                {item.status === 'completed' ? (
                                                    <>
                                                        <CameraIcon size={12} color={colors.textMuted} />
                                                        <Text style={[styles.noImageText, { color: colors.textMuted }]}>No Image</Text>
                                                    </>
                                                ) : (
                                                    <>
                                                        <Clock size={12} color={colors.secondary} />
                                                        <Text style={[styles.noImageText, { color: colors.secondary }]}>Active</Text>
                                                    </>
                                                )}
                                            </View>
                                        )}

                                        {!!item.endLocation?.address && (
                                            <View style={styles.locationContainer}>
                                                <MapPin size={10} color={colors.textMuted} />
                                                <Text style={[styles.locationText, { color: colors.textMuted }]} numberOfLines={2}>
                                                    {item.endLocation.address}
                                                </Text>
                                            </View>
                                        )}
                                    </View>
                                </View>

                                {!!item.totalDuration && (
                                    <View style={[styles.footer, { borderTopColor: colors.border }]}>
                                        <Clock size={12} color={colors.textMuted} />
                                        <Text style={[styles.durationText, { color: colors.textMuted }]}>
                                            Total Duration: {Math.floor(item.totalDuration / 3600)}h {Math.floor((item.totalDuration % 3600) / 60)}m
                                        </Text>
                                    </View>
                                )}
                            </View>
                        )}
                        ListEmptyComponent={
                            <View style={styles.emptyState}>
                                <CalendarIcon size={40} color={colors.border} />
                                <Text style={[styles.emptyText, { color: colors.textMuted }]}>No sessions recorded for this date.</Text>
                            </View>
                        }
                    />
                )}
            </SafeAreaView>

            {/* Image Modal */}
            <Modal visible={modalVisible} transparent={true} animationType="fade" onRequestClose={() => setModalVisible(false)}>
                <View style={[styles.modalOverlay, { backgroundColor: 'rgba(0,0,0,0.9)' }]}>
                    <TouchableOpacity style={styles.closeModalBtn} onPress={() => setModalVisible(false)}>
                        <X size={24} color="#fff" />
                    </TouchableOpacity>
                    {!!selectedImage && (
                        <Image
                            source={{ uri: selectedImage }}
                            style={styles.fullImage}
                            resizeMode="contain"
                            onError={(e) => console.log("Image Load Error:", e.nativeEvent.error)}
                        />
                    )}
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingBottom: 10,
        paddingTop: 8,
    },
    backBtn: {
        width: 36,
        height: 36,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 8,
    },
    headerTitle: {
        fontSize: 16,
        fontWeight: '900',
    },
    headerSubtitle: {
        fontSize: 11,
        fontWeight: '600',
    },
    listContent: {
        padding: 16,
    },
    card: {
        padding: 8,
        borderRadius: 10,
        marginBottom: 8,
        borderWidth: 1,
        elevation: 1,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 6,
    },
    sessionBadge: {
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 5,
    },
    sessionText: {
        fontSize: 9,
        fontWeight: '800',
        textTransform: 'uppercase',
    },
    statusBadge: {
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 5,
    },
    statusText: {
        fontSize: 9,
        fontWeight: '900',
    },
    viewBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 10,
        paddingVertical: 6,
        borderRadius: 8,
        marginTop: 6,
        gap: 5,
    },
    viewBtnText: {
        fontSize: 11,
        fontWeight: '800',
    },
    noImageBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
        marginTop: 6,
        gap: 4,
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.05)',
        backgroundColor: 'rgba(0,0,0,0.02)',
    },
    noImageText: {
        fontSize: 10,
        fontWeight: '700',
    },
    locationContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 6,
        paddingHorizontal: 4,
        gap: 4,
    },
    locationText: {
        fontSize: 9,
        fontWeight: '600',
        flex: 1,
        textAlign: 'center',
    },
    timeRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        paddingVertical: 6,
    },
    timeBlock: {
        flex: 1,
        alignItems: 'center',
    },
    timeInfo: {
        alignItems: 'center',
    },
    timeLabel: {
        fontSize: 8,
        fontWeight: '800',
        textTransform: 'uppercase',
        marginBottom: 1,
        letterSpacing: 0.3,
    },
    timeValue: {
        fontSize: 14,
        fontWeight: '900',
    },
    divider: {
        width: 1,
        height: 50,
        alignSelf: 'center',
        opacity: 0.4,
    },
    footer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 6,
        borderTopWidth: 1,
        gap: 5,
    },
    durationText: {
        fontSize: 10,
        fontWeight: '600',
    },
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 50,
        gap: 12,
    },
    emptyText: {
        fontSize: 14,
        fontWeight: '500',
    },
    modalOverlay: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    fullImage: {
        width: '90%',
        height: '80%',
        borderRadius: 12,
    },
    closeModalBtn: {
        position: 'absolute',
        top: 40,
        right: 20,
        zIndex: 10,
        padding: 10,
    },
});
