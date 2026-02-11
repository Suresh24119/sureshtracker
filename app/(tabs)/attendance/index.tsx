import React, { useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    FlatList,
    ActivityIndicator,
    RefreshControl,
} from "react-native";
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Menu, MapPin, History } from "lucide-react-native";

// Theme & Context
import { useTheme } from "../../../src/context/ThemeContext";

// Hooks
import { useAttendance } from "../../../src/hooks/useAttendance";

// Components
import { NeuralStatusLine } from "../../../src/components/UI/NeuralStatusLine";
import { OverflowMenu } from "../../../src/components/Navigation/OverflowMenu";
import {
    AdmissionStatusCard,
    AttendanceActionButtons,
    AttendanceHistoryCard,
    AttendanceImageModal
} from "../../../src/components/Attendance";

export default function AttendanceScreen() {
    const { colors, isDark } = useTheme();
    const router = useRouter();
    const [menuVisible, setMenuVisible] = useState(false);

    const {
        history,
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
    } = useAttendance();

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
                    <AdmissionStatusCard
                        colors={colors}
                        checkInTime={checkInTime}
                        checkOutTime={checkOutTime}
                        activeSession={activeSession}
                        lastTodaySession={lastTodaySession}
                        isSessionActive={isSessionActive}
                        onViewImage={setSelectedImage}
                    />

                    <AttendanceActionButtons
                        colors={colors}
                        isSessionActive={isSessionActive}
                        btnLoading={btnLoading}
                        onCheckIn={handleCheckIn}
                        onCheckOut={handleCheckOut}
                    />

                    {/* Map & History Quick Links */}
                    <View style={styles.mapActions}>
                        <TouchableOpacity
                            style={[styles.mapBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
                            onPress={() => router.push('/live-tracking')}
                        >
                            <MapPin size={20} color={colors.primary} />
                            <Text style={[styles.mapBtnText, { color: colors.text }]}>Live Map</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.mapBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
                            onPress={() => router.push('/route-history')}
                        >
                            <History size={20} color={colors.secondary} />
                            <Text style={[styles.mapBtnText, { color: colors.text }]}>Route History</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.historySection}>
                        <Text style={[styles.subHeader, { color: colors.text }]}>Attendance History</Text>
                        <FlatList
                            data={history}
                            keyExtractor={(item) => item[0]}
                            renderItem={({ item }) => (
                                <AttendanceHistoryCard
                                    date={item[0]}
                                    sessions={item[1]}
                                    colors={colors}
                                    onPress={() => router.push(`/attendance/${item[0]}`)}
                                    onViewImage={setSelectedImage}
                                />
                            )}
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
                            ListEmptyComponent={
                                <Text style={[styles.emptyText, { color: colors.textMuted }]}>
                                    No attendance records found.
                                </Text>
                            }
                        />
                    </View>
                </View>
            </SafeAreaView>

            <OverflowMenu visible={menuVisible} onClose={() => setMenuVisible(false)} />

            <AttendanceImageModal
                visible={!!selectedImage}
                imageUri={selectedImage}
                onClose={() => setSelectedImage(null)}
            />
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
    header: {
        fontSize: 18,
        fontWeight: "900",
        letterSpacing: -0.5
    },
    subHeader: {
        fontSize: 13,
        fontWeight: "900",
        marginBottom: 8,
        marginTop: 5,
        textTransform: 'uppercase',
        letterSpacing: 0.5
    },
    historySection: {
        flex: 1,
        marginTop: 5,
    },
    emptyText: {
        textAlign: 'center',
        marginTop: 50,
        fontSize: 14,
        fontWeight: '500',
    },
    mapActions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 15,
        marginTop: -5,
    },
    mapBtn: {
        flex: 0.48,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
        borderRadius: 12,
        borderWidth: 1,
        elevation: 1,
    },
    mapBtnText: {
        marginLeft: 8,
        fontSize: 13,
        fontWeight: '700',
    }
});
