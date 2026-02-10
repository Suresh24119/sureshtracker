import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { MapPin, Clock, Eye, Camera as CameraIcon } from 'lucide-react-native';
import dayjs from 'dayjs';
import { AttendanceSession } from '../../services/attendance.service';

interface AttendanceSessionCardProps {
    item: AttendanceSession;
    index: number;
    totalSessions: number;
    colors: any;
    onViewImage: (path: string) => void;
}

export const AttendanceSessionCard = ({ item, index, totalSessions, colors, onViewImage }: AttendanceSessionCardProps) => {
    return (
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.cardHeader}>
                <View style={[styles.sessionBadge, { backgroundColor: colors.primary + '15' }]}>
                    <Text style={[styles.sessionText, { color: colors.primary }]}>Session {totalSessions - index}</Text>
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
                            onPress={() => item.startSelfie && onViewImage(item.startSelfie)}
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
                            onPress={() => item.endSelfie && onViewImage(item.endSelfie)}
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
    );
};

const styles = StyleSheet.create({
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
});
