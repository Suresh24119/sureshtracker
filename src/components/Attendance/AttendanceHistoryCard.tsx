import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { MapPin, Clock } from 'lucide-react-native';
import dayjs from 'dayjs';
import { getFullUrl } from '../../utils/image.utils';
import { AttendanceRecord } from '../../hooks/useAttendance';

interface AttendanceHistoryCardProps {
    date: string;
    sessions: AttendanceRecord[];
    colors: any;
    onPress: () => void;
    onViewImage: (uri: string | null) => void;
}

export const AttendanceHistoryCard = ({
    date,
    sessions,
    colors,
    onPress,
    onViewImage
}: AttendanceHistoryCardProps) => {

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
            onPress={onPress}
        >
            <View style={{ flex: 1 }}>
                {/* Date Header */}
                <View style={styles.cardHeader}>
                    <Text style={[styles.historyDate, { color: colors.text }]}>{dayjs(date).format("DD MMM YYYY")}</Text>
                    <View style={[
                        styles.statusBadge,
                        { backgroundColor: hasActiveSession ? colors.secondary + '20' : colors.success + '20' }
                    ]}>
                        <Text style={[
                            styles.statusBadgeText,
                            { color: hasActiveSession ? colors.secondary : colors.success }
                        ]}>
                            {hasActiveSession ? "ACTIVE" : "COMPLETED"}
                        </Text>
                    </View>
                </View>

                {/* Session Details */}
                <View style={styles.sessionRow}>
                    {/* Check-In Info */}
                    <View style={{ flex: 1 }}>
                        <View style={styles.sessionInfo}>
                            {firstSession?.startSelfie ? (
                                <TouchableOpacity
                                    style={styles.thumbnailBtn}
                                    onPress={() => onViewImage(getFullUrl(firstSession.startSelfie))}
                                >
                                    <Image
                                        source={{ uri: getFullUrl(firstSession.startSelfie) as string }}
                                        style={[styles.thumbnail, { backgroundColor: colors.border + '30' }]}
                                    />
                                </TouchableOpacity>
                            ) : (
                                <View style={[styles.thumbnailPlaceholder, { backgroundColor: colors.border, marginRight: 6 }]}>
                                    <Text style={{ fontSize: 8 }}>📷</Text>
                                </View>
                            )}
                            <View>
                                <Text style={[styles.infoLabel, { color: colors.textMuted }]}>Check-In</Text>
                                <Text style={[styles.infoValue, { color: colors.text }]}>
                                    {dayjs(firstSession.startTime).format("hh:mm A")}
                                </Text>
                            </View>
                        </View>
                    </View>

                    {/* Check-Out Info */}
                    <View style={{ flex: 1, alignItems: 'flex-end' }}>
                        <View style={styles.sessionInfo}>
                            <View style={{ alignItems: 'flex-end' }}>
                                <Text style={[styles.infoLabel, { color: colors.textMuted }]}>Check-Out</Text>
                                <Text style={[styles.infoValue, { color: colors.text }]}>
                                    {lastCompletedSession?.endTime ? dayjs(lastCompletedSession.endTime).format("hh:mm A") : "--:--"}
                                </Text>
                            </View>
                            {lastCompletedSession?.endSelfie ? (
                                <TouchableOpacity
                                    style={styles.thumbnailBtnRight}
                                    onPress={() => onViewImage(getFullUrl(lastCompletedSession.endSelfie))}
                                >
                                    <Image
                                        source={{ uri: getFullUrl(lastCompletedSession.endSelfie) as string }}
                                        style={[styles.thumbnail, { backgroundColor: colors.border + '30' }]}
                                    />
                                </TouchableOpacity>
                            ) : (
                                <View style={[styles.thumbnailPlaceholder, { backgroundColor: colors.border + '30', marginLeft: 6 }]}>
                                    <Text style={{ fontSize: 8 }}>📷</Text>
                                </View>
                            )}
                        </View>
                    </View>
                </View>

                {/* Duration and Address Info */}
                <View style={[styles.cardFooter, { borderTopColor: colors.border }]}>
                    <View style={styles.footerRow}>
                        <MapPin size={11} color={colors.textMuted} />
                        <Text style={[styles.footerText, { color: colors.textMuted }]} numberOfLines={1}>
                            {firstSession.startLocation?.address || 'Location unavailable'}
                        </Text>
                    </View>
                    <View style={styles.footerStats}>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <Clock size={11} color={colors.textMuted} />
                            <Text style={[styles.footerTextSmall, { color: colors.textMuted }]}>
                                {totalDurationSeconds > 0 ? `${hours}h ${minutes}m` : 'No duration'}
                            </Text>
                        </View>
                        <Text style={[styles.sessionCount, { color: colors.textMuted }]}>
                            {sessions.length} {sessions.length === 1 ? 'Session' : 'Sessions'}
                        </Text>
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    historyCard: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 12,
        borderRadius: 16,
        marginBottom: 8,
        borderWidth: 1,
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    historyDate: {
        fontWeight: '800',
        fontSize: 13,
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
    },
    statusBadgeText: {
        fontSize: 10,
        fontWeight: '900',
        textTransform: 'uppercase',
    },
    sessionRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 6,
    },
    sessionInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 2,
    },
    thumbnailBtn: {
        marginRight: 6,
    },
    thumbnailBtnRight: {
        marginLeft: 6,
    },
    thumbnail: {
        width: 24,
        height: 24,
        borderRadius: 6,
    },
    thumbnailPlaceholder: {
        width: 24,
        height: 24,
        borderRadius: 6,
        alignItems: 'center',
        justifyContent: 'center',
    },
    infoLabel: {
        fontSize: 9,
        fontWeight: '700',
        textTransform: 'uppercase',
    },
    infoValue: {
        fontSize: 13,
        fontWeight: '900',
    },
    cardFooter: {
        marginTop: 4,
        paddingTop: 6,
        borderTopWidth: 1,
    },
    footerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 2,
    },
    footerText: {
        fontSize: 10,
        fontWeight: '700',
        marginLeft: 4,
        flex: 1,
    },
    footerStats: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    footerTextSmall: {
        fontSize: 11,
        fontWeight: '700',
        marginLeft: 4,
    },
    sessionCount: {
        fontSize: 11,
        fontWeight: '600',
    },
});
