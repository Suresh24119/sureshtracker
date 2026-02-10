import React, { useState, useEffect } from "react";
import { useQuery } from '@tanstack/react-query';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Alert,
    FlatList,
    ActivityIndicator,
    Modal,
    RefreshControl,
} from "react-native";
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as Location from "expo-location";
import * as ImagePicker from "expo-image-picker";
import dayjs from "dayjs";
import { MapPin, CheckCircle, XCircle, Clock, Eye, Menu } from "lucide-react-native";
import { OverflowMenu } from "../../../src/components/Navigation/OverflowMenu";
import { useFocusEffect } from '@react-navigation/native';
import { useAlert } from '../../../src/context/AlertContext';
import attendanceService from "../../../src/services/attendance.service";
import { authStore, useAuthStore } from "../../../src/store/auth.store";
import { useTheme } from "../../../src/context/ThemeContext";
import { NeuralStatusLine } from "../../../src/components/UI/NeuralStatusLine";
import { useBackgroundTask } from "../../../src/hooks/useBackgroundTask";
import { BASE_URL } from "../../../src/constants/config";
import { Image } from "react-native";
import { getFullUrl } from "../../../src/utils/image.utils";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { mediaRepository } from "../../../src/repositories/media.repository";

const ATTENDANCE_INTENT_KEY = 'pending_attendance_intent';

interface AttendanceRecord {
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

export default function AttendanceScreen() {
    const { colors } = useTheme();
    const router = useRouter();
    const [refreshing, setRefreshing] = useState(false);
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const { showAlert } = useAlert();
    const [checkInTime, setCheckInTime] = useState<string | null>(null);
    const [checkOutTime, setCheckOutTime] = useState<string | null>(null);
    const [activeSession, setActiveSession] = useState<any>(null);
    const [lastTodaySession, setLastTodaySession] = useState<any>(null);
    const [menuVisible, setMenuVisible] = useState(false);
    const [btnLoading, setBtnLoading] = useState(false);
    const [isSessionActive, setIsSessionActive] = useState(false);
    const { isTracking, toggleTracking } = useBackgroundTask();
    const { token } = useAuthStore();

    // Location state
    const [currentLocation, setCurrentLocation] = useState<{
        latitude: number;
        longitude: number;
        address?: string;
    } | null>(null);

    const { data: history = [], isLoading: loading, refetch: loadData } = useQuery({
        queryKey: ['attendanceHistory'],
        enabled: !!token,
        queryFn: async () => {
            const data = await attendanceService.fetchHistory(20) as any;
            if (data.length > 0) {
                console.log('🖼️ First session data:', {
                    date: data[0].date,
                    startSelfie: data[0].startSelfie,
                    endSelfie: data[0].endSelfie,
                });
            }
            return data;
        }
    });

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

    // 🔄 Recovery Logic: Recover selfie after Android Activity Restart
    useEffect(() => {
        const recoverAttendance = async () => {
            try {
                const recoveredUri = await mediaRepository.handlePendingResult();
                if (recoveredUri) {
                    const intent = await AsyncStorage.getItem(ATTENDANCE_INTENT_KEY);

                    if (intent === 'check-in') {
                        console.log('🔄 [Attendance] Recovering Check-In selfie...');
                        // Recover saved location if available
                        const savedLocationStr = await AsyncStorage.getItem('pending_location');
                        const savedLocation = savedLocationStr ? JSON.parse(savedLocationStr) : null;
                        handleCheckInFromUri(recoveredUri, savedLocation);
                    } else if (intent === 'check-out') {
                        console.log('🔄 [Attendance] Recovering Check-Out selfie...');
                        // Recover saved location if available
                        const savedLocationStr = await AsyncStorage.getItem('pending_location');
                        const savedLocation = savedLocationStr ? JSON.parse(savedLocationStr) : null;
                        handleCheckOutFromUri(recoveredUri, savedLocation);
                    }
                }

                // 2. Resume Tracking if it was suspended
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

    // Helper functions for recovery
    const handleCheckInFromUri = async (selfieUri: string, location: any = null) => {
        try {
            setBtnLoading(true);
            const session = await attendanceService.checkIn(selfieUri);
            setCheckInTime(dayjs(session.startTime).format("hh:mm A"));
            setActiveSession(session);
            setIsSessionActive(true);
            setCurrentLocation(location);
            setTimeout(() => toggleTracking(true).catch(e => { }), 1000);
            showAlert("Recovered", "Check-in completed successfully!", "success");
            await loadData();
        } catch (e) {
            showAlert("Error", "Check-in recovery failed.", "error");
        } finally {
            setBtnLoading(false);
            await AsyncStorage.removeItem('pending_location');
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
            await AsyncStorage.removeItem('pending_location');
        }
    };

    useFocusEffect(
        React.useCallback(() => {
            loadData();
        }, [])
    );

    const onRefresh = async () => {
        setRefreshing(true);
        await loadData();
        setRefreshing(false);
    };



    const getCurrentLocation = async () => {
        try {
            // Request permission
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                showAlert("Permission Denied", "Location permission is required for attendance tracking.", "warning");
                return null;
            }

            // Get location
            const location = await Location.getCurrentPositionAsync({
                accuracy: Location.Accuracy.Balanced
            });

            const { latitude, longitude } = location.coords;

            // Reverse geocode for address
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

    const takeSelfie = async () => {
        return await mediaRepository.captureImage('camera', {
            cameraType: ImagePicker.CameraType.front,
            allowsEditing: false,
            quality: 0.1,
            base64: false,
        });
    };

    const handleCheckIn = async () => {
        if (isSessionActive) {
            showAlert("Process Active", "You already have a session in progress.", "warning");
            return;
        }

        try {
            setBtnLoading(true);

            // 1. Get location FIRST
            const location = await getCurrentLocation();
            if (!location) {
                setBtnLoading(false);
                return;
            }

            // 2. Save intent and location for recovery
            await AsyncStorage.setItem(ATTENDANCE_INTENT_KEY, 'check-in');
            await AsyncStorage.setItem('pending_location', JSON.stringify(location));

            // 3. Capture selfie
            const selfieUri = await takeSelfie();
            if (!selfieUri) {
                await AsyncStorage.removeItem(ATTENDANCE_INTENT_KEY);
                await AsyncStorage.removeItem('pending_location');
                setBtnLoading(false);
                return;
            }

            // 4. Send to backend
            const session = await attendanceService.checkIn(selfieUri);
            await AsyncStorage.removeItem(ATTENDANCE_INTENT_KEY);
            await AsyncStorage.removeItem('pending_location');

            // 🔥 INSTANT UI UPDATE
            setCheckInTime(dayjs(session.startTime).format("hh:mm A"));
            setActiveSession(session);
            setIsSessionActive(true);
            setCurrentLocation(location);

            // Success -> START tracking
            setTimeout(() => {
                toggleTracking(true).catch(e => console.log('Post-checkin tracking error:', e));
            }, 1500);

            showAlert("Success", `Checked in at ${location.address || 'your location'} successfully!`, "success");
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

            // 1. Get location FIRST
            const location = await getCurrentLocation();
            if (!location) {
                setBtnLoading(false);
                return;
            }

            // 2. Save intent and location
            await AsyncStorage.setItem(ATTENDANCE_INTENT_KEY, 'check-out');
            await AsyncStorage.setItem('pending_location', JSON.stringify(location));

            // 3. Capture selfie
            const selfieUri = await takeSelfie();
            if (!selfieUri) {
                await AsyncStorage.removeItem(ATTENDANCE_INTENT_KEY);
                await AsyncStorage.removeItem('pending_location');
                setBtnLoading(false);
                return;
            }

            const session = await attendanceService.checkOut("USER_MANUAL", selfieUri);
            await AsyncStorage.removeItem(ATTENDANCE_INTENT_KEY);
            await AsyncStorage.removeItem('pending_location');

            // 🔥 INSTANT UI UPDATE
            setCheckOutTime(dayjs(session.endTime).format("hh:mm A"));
            setLastTodaySession(session);
            setActiveSession(null);
            setIsSessionActive(false);

            // Success -> STOP tracking
            await toggleTracking(false);

            showAlert("Success", `Checked out at ${location.address || 'your location'} successfully!`, "success");
            await loadData();
        } catch (error) {
            console.error('Check-out failed:', error);
            showAlert("Error", "Check-out failed. Please try again.", "error");

            setTimeout(() => {
                toggleTracking(true).catch(e => console.log('Fail-safe tracking resume error:', e));
            }, 1000);
        } finally {
            setBtnLoading(false);
        }
    };



    if (loading) {
        return (
            <View style={[styles.container, styles.centered, { backgroundColor: colors.background }]}>
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <NeuralStatusLine isActive={isTracking} />
            <SafeAreaView style={styles.safeArea} edges={['top']}>
                {/* Modern Header */}
                <View style={styles.headerRow}>
                    <TouchableOpacity
                        onPress={() => setMenuVisible(true)}
                        style={[styles.menuBtn, { borderColor: colors.border }]}
                    >
                        <Menu size={24} color={colors.text} />
                    </TouchableOpacity>
                    <View style={{ flex: 1, alignItems: 'center', marginRight: 42 }}>
                        <Text style={[styles.header, { color: colors.text }]}>Attendance</Text>
                        <Text style={{ fontSize: 10, color: colors.textMuted, fontWeight: '800' }}>Daily Log</Text>
                    </View>
                </View>

                <View style={{ flex: 1, paddingHorizontal: 20 }}>
                    <View style={[styles.statusCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                        <View style={styles.dateRow}>
                            <Clock size={16} color={colors.textMuted} />
                            <Text style={[styles.dateText, { color: colors.textMuted }]}>{dayjs().format("DD MMM YYYY")}</Text>
                        </View>

                        <View style={styles.statsContainer}>
                            <View style={styles.statBox}>
                                <Text style={[styles.statLabel, { color: colors.textMuted }]}>Check-In</Text>
                                <TouchableOpacity
                                    style={[styles.miniThumbnailContainer, { borderColor: colors.border }]}
                                    onPress={() => (activeSession?.startSelfie || lastTodaySession?.startSelfie) && setSelectedImage(getFullUrl(activeSession?.startSelfie || lastTodaySession?.startSelfie))}
                                >
                                    {getFullUrl(activeSession?.startSelfie || lastTodaySession?.startSelfie) ? (
                                        <Image
                                            source={{ uri: getFullUrl(activeSession?.startSelfie || lastTodaySession?.startSelfie) as string }}
                                            style={styles.miniThumbnail}
                                            key={activeSession?.startSelfie || lastTodaySession?.startSelfie}
                                        />
                                    ) : (
                                        <View style={styles.thumbnailPlaceholder}>
                                            <Text style={{ fontSize: 10 }}>📷</Text>
                                        </View>
                                    )}
                                </TouchableOpacity>
                                <Text style={[styles.statValue, { color: colors.text }]}>{checkInTime || "--:--"}</Text>
                            </View>
                            <View style={[styles.divider, { backgroundColor: colors.border }]} />
                            <View style={styles.statBox}>
                                <Text style={[styles.statLabel, { color: colors.textMuted }]}>Check-Out</Text>
                                <TouchableOpacity
                                    style={[styles.miniThumbnailContainer, { borderColor: colors.border }]}
                                    onPress={() => lastTodaySession?.endSelfie && setSelectedImage(getFullUrl(lastTodaySession?.endSelfie))}
                                >
                                    {getFullUrl(lastTodaySession?.endSelfie) ? (
                                        <Image
                                            source={{ uri: getFullUrl(lastTodaySession?.endSelfie) as string }}
                                            style={styles.miniThumbnail}
                                            key={lastTodaySession?.endSelfie}
                                        />
                                    ) : (
                                        <View style={styles.thumbnailPlaceholder}>
                                            <Text style={{ fontSize: 10 }}>📷</Text>
                                        </View>
                                    )}
                                </TouchableOpacity>
                                <Text style={[styles.statValue, { color: colors.text }]}>{checkOutTime || "--:--"}</Text>
                            </View>
                        </View>
                        {isSessionActive && (
                            <Text style={{ textAlign: 'center', marginTop: 10, fontSize: 11, fontWeight: '700', color: colors.secondary }}>
                                SESSION IN PROGRESS
                            </Text>
                        )}
                        {!isSessionActive && !!checkOutTime && checkOutTime !== "--:--" && (
                            <Text style={{ textAlign: 'center', marginTop: 10, fontSize: 11, fontWeight: '700', color: colors.success }}>
                                LATEST SESSION COMPLETED
                            </Text>
                        )}
                    </View>

                    <View style={styles.actionContainer}>
                        <TouchableOpacity
                            style={[styles.button, { backgroundColor: (isSessionActive || btnLoading) ? colors.border : colors.success }]}
                            onPress={handleCheckIn}
                            disabled={isSessionActive || btnLoading}
                        >
                            {btnLoading ? <ActivityIndicator color="#fff" /> : (
                                <>
                                    <CheckCircle color="#fff" size={20} />
                                    <Text style={styles.btnText}>Check In</Text>
                                </>
                            )}
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.button, { backgroundColor: (!isSessionActive || btnLoading) ? colors.border : colors.error }]}
                            onPress={handleCheckOut}
                            disabled={!isSessionActive || btnLoading}
                        >
                            {btnLoading ? <ActivityIndicator color="#fff" /> : (
                                <>
                                    <XCircle color="#fff" size={20} />
                                    <Text style={styles.btnText}>Check Out</Text>
                                </>
                            )}
                        </TouchableOpacity>
                    </View>

                    <View style={styles.historySection}>
                        <Text style={[styles.subHeader, { color: colors.text }]}>Attendance History</Text>
                        <FlatList
                            data={Object.entries(
                                history.reduce((acc: Record<string, AttendanceRecord[]>, curr: AttendanceRecord) => {
                                    if (!acc[curr.date]) acc[curr.date] = [];
                                    acc[curr.date].push(curr);
                                    return acc;
                                }, {})
                            ).sort((a, b) => b[0].localeCompare(a[0]))}
                            keyExtractor={(item) => item[0]}
                            renderItem={({ item }) => {
                                const date = item[0];
                                const sessions = item[1] as AttendanceRecord[];

                                // Calculate daily statistics
                                const completedSessions = sessions.filter(s => s.status === 'completed');
                                const hasActiveSession = sessions.some(s => s.status === 'active');

                                // Get first check-in and last check-out
                                const firstSession = sessions.reduce((earliest, curr) =>
                                    !earliest || new Date(curr.startTime) < new Date(earliest.startTime) ? curr : earliest
                                    , sessions[0]);

                                const lastCompletedSession = completedSessions.length > 0
                                    ? completedSessions.reduce((latest, curr) =>
                                        !latest || (curr.endTime && new Date(curr.endTime) > new Date(latest.endTime || 0)) ? curr : latest
                                        , completedSessions[0])
                                    : null;

                                // Calculate total duration for the day (in seconds)
                                const totalDurationSeconds = sessions.reduce((sum, session) => {
                                    return sum + (session.totalDuration || 0);
                                }, 0);

                                const hours = Math.floor(totalDurationSeconds / 3600);
                                const minutes = Math.floor((totalDurationSeconds % 3600) / 60);


                                return (
                                    <TouchableOpacity
                                        style={[styles.historyCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
                                        onPress={() => router.push(`/attendance/${date}`)}
                                    >
                                        <View style={{ flex: 1 }}>
                                            {/* Date Header */}
                                            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                                                <Text style={[styles.historyDate, { color: colors.text }]}>{dayjs(date).format("DD MMM YYYY")}</Text>
                                                <View style={[
                                                    styles.statusBadge,
                                                    { backgroundColor: hasActiveSession ? colors.secondary + '20' : colors.success + '20' }
                                                ]}>
                                                    <Text style={[
                                                        styles.statusText,
                                                        { color: hasActiveSession ? colors.secondary : colors.success }
                                                    ]}>
                                                        {hasActiveSession ? "ACTIVE" : "COMPLETED"}
                                                    </Text>
                                                </View>
                                            </View>


                                            {/* Session Details */}
                                            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                                                {/* Check-In Info */}
                                                <View style={{ flex: 1 }}>
                                                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 2 }}>
                                                        {(firstSession as any)?.startSelfie ? (
                                                            <TouchableOpacity
                                                                style={{ marginRight: 6 }}
                                                                onPress={() => setSelectedImage(getFullUrl((firstSession as any).startSelfie))}
                                                            >
                                                                <Image
                                                                    source={{ uri: getFullUrl((firstSession as any).startSelfie) as string }}
                                                                    style={{ width: 24, height: 24, borderRadius: 6, backgroundColor: colors.border + '30' }}
                                                                    defaultSource={{ uri: 'https://i.pravatar.cc/50?u=checkin' }} // Minimal fallback
                                                                />
                                                            </TouchableOpacity>
                                                        ) : (
                                                            <View style={{ width: 24, height: 24, borderRadius: 6, backgroundColor: colors.border, marginRight: 6, alignItems: 'center', justifyContent: 'center' }}>
                                                                <Text style={{ fontSize: 8, color: colors.textMuted }}>📷</Text>
                                                            </View>
                                                        )}
                                                        <View>
                                                            <Text style={[{ fontSize: 9, color: colors.textMuted, fontWeight: '700', textTransform: 'uppercase' }]}>
                                                                Check-In
                                                            </Text>
                                                            <Text style={[{ fontSize: 13, color: colors.text, fontWeight: '900' }]}>
                                                                {dayjs(firstSession.startTime).format("hh:mm A")}
                                                            </Text>
                                                        </View>
                                                    </View>
                                                </View>

                                                {/* Check-Out Info */}
                                                <View style={{ flex: 1, alignItems: 'flex-end' }}>
                                                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 2 }}>
                                                        <View style={{ alignItems: 'flex-end' }}>
                                                            <Text style={[{ fontSize: 9, color: colors.textMuted, fontWeight: '700', textTransform: 'uppercase' }]}>
                                                                Check-Out
                                                            </Text>
                                                            <Text style={[{ fontSize: 13, color: colors.text, fontWeight: '900' }]}>
                                                                {lastCompletedSession?.endTime ? dayjs(lastCompletedSession.endTime).format("hh:mm A") : "--:--"}
                                                            </Text>
                                                        </View>
                                                        {lastCompletedSession?.endSelfie ? (
                                                            <TouchableOpacity
                                                                style={{ marginLeft: 6 }}
                                                                onPress={() => setSelectedImage(getFullUrl((lastCompletedSession as any).endSelfie))}
                                                            >
                                                                <Image
                                                                    source={{ uri: getFullUrl((lastCompletedSession as any).endSelfie) as string }}
                                                                    style={{ width: 24, height: 24, borderRadius: 6, backgroundColor: colors.border + '30' }}
                                                                    defaultSource={{ uri: 'https://i.pravatar.cc/50?u=checkout' }}
                                                                />
                                                            </TouchableOpacity>
                                                        ) : (
                                                            <View style={{ width: 24, height: 24, borderRadius: 6, backgroundColor: colors.border + '30', marginLeft: 6, alignItems: 'center', justifyContent: 'center' }}>
                                                                <Text style={{ fontSize: 8 }}>📷</Text>
                                                            </View>
                                                        )}
                                                    </View>
                                                </View>
                                            </View>

                                            {/* Duration and Adress Info */}
                                            <View style={{ marginTop: 4, paddingTop: 6, borderTopWidth: 1, borderTopColor: colors.border }}>
                                                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 2 }}>
                                                    <MapPin size={11} color={colors.textMuted} />
                                                    <Text style={[{ fontSize: 10, color: colors.textMuted, fontWeight: '700', marginLeft: 4 }]} numberOfLines={1}>
                                                        {firstSession.startLocation?.address || 'Location unavailable'}
                                                    </Text>
                                                </View>
                                                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                                                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                                        <Clock size={11} color={colors.textMuted} />
                                                        <Text style={[{ fontSize: 11, color: colors.textMuted, fontWeight: '700', marginLeft: 4 }]}>
                                                            {totalDurationSeconds > 0 ? `${hours}h ${minutes}m` : 'No duration'}
                                                        </Text>
                                                    </View>
                                                    <Text style={[styles.historyTime, { color: colors.textMuted }]}>
                                                        {sessions.length} {sessions.length === 1 ? 'Session' : 'Sessions'}
                                                    </Text>
                                                </View>
                                            </View>
                                        </View>
                                    </TouchableOpacity>
                                );
                            }}
                            contentContainerStyle={{ paddingBottom: 120 }}
                            showsVerticalScrollIndicator={false}
                            refreshControl={
                                <RefreshControl
                                    refreshing={refreshing}
                                    onRefresh={onRefresh}
                                    colors={[colors.primary]}
                                    tintColor={colors.primary}
                                />
                            }
                            ListEmptyComponent={<Text style={[styles.emptyText, { color: colors.textMuted }]}>No attendance records found.</Text>}
                        />
                    </View>
                </View>
            </SafeAreaView>

            <OverflowMenu visible={menuVisible} onClose={() => setMenuVisible(false)} />

            {/* Image Modal */}
            <Modal visible={!!selectedImage} transparent={true} animationType="fade" onRequestClose={() => setSelectedImage(null)}>
                <View style={[styles.modalOverlay, { backgroundColor: 'rgba(0,0,0,0.9)' }]}>
                    <TouchableOpacity style={styles.closeModalBtn} onPress={() => setSelectedImage(null)}>
                        <XCircle size={30} color="#fff" />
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
    safeArea: { flex: 1 },
    centered: { justifyContent: 'center', alignItems: 'center' },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 8,
        paddingBottom: 10,
    },
    menuBtn: {
        width: 38,
        height: 38,
        borderRadius: 12,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    header: { fontSize: 18, fontWeight: "900", letterSpacing: -0.5 },
    subHeader: { fontSize: 13, fontWeight: "900", marginBottom: 8, marginTop: 5, textTransform: 'uppercase', letterSpacing: 0.5 },
    statusCard: {
        padding: 12,
        borderRadius: 16,
        marginBottom: 8,
        borderWidth: 1,
        elevation: 2,
    },
    dateRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 10,
    },
    dateText: {
        marginLeft: 6,
        fontSize: 13,
        fontWeight: '800'
    },
    statsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
    },
    statBox: {
        alignItems: 'center',
    },
    statLabel: {
        fontSize: 9,
        marginBottom: 2,
        fontWeight: '800',
        textTransform: 'uppercase',
    },
    statValue: {
        fontSize: 16,
        fontWeight: "900",
    },
    miniThumbnailContainer: {
        width: 34,
        height: 34,
        borderRadius: 8,
        overflow: 'hidden',
        marginBottom: 6,
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.05)',
        backgroundColor: '#f0f0f0',
    },
    miniThumbnail: {
        width: '100%',
        height: '100%',
    },
    thumbnailPlaceholder: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: 0.5,
    },
    divider: {
        width: 1,
        height: 24,
    },
    actionContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    button: {
        flex: 0.48,
        flexDirection: 'row',
        padding: 12,
        borderRadius: 12,
        alignItems: "center",
        justifyContent: 'center',
        elevation: 2,
    },
    btnText: { color: "#fff", fontSize: 13, fontWeight: "800", marginLeft: 6 },
    historySection: {
        flex: 1,
        marginTop: 5,
    },
    historyCard: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 12,
        borderRadius: 16,
        marginBottom: 8,
        borderWidth: 1,
    },
    historyDate: {
        fontWeight: '800',
        fontSize: 13,
    },
    historyTime: {
        fontSize: 11,
        fontWeight: '600',
        marginTop: 1,
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
    },
    statusText: {
        fontSize: 10,
        fontWeight: '900',
        textTransform: 'uppercase',
    },
    emptyText: {
        textAlign: 'center',
        marginTop: 30,
        fontSize: 12,
        fontWeight: '600',
    },
    modalOverlay: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    closeModalBtn: {
        position: 'absolute',
        top: 50,
        right: 20,
        zIndex: 10,
        padding: 10,
    },
    fullImage: {
        width: '90%',
        height: '80%',
        borderRadius: 12,
    }
});
