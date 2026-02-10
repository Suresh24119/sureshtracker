import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Clock } from 'lucide-react-native';
import dayjs from 'dayjs';
import { getFullUrl } from '../../utils/image.utils';

interface AdmissionStatusCardProps {
    colors: any;
    checkInTime: string | null;
    checkOutTime: string | null;
    activeSession: any;
    lastTodaySession: any;
    isSessionActive: boolean;
    onViewImage: (uri: string | null) => void;
}

export const AdmissionStatusCard = ({
    colors,
    checkInTime,
    checkOutTime,
    activeSession,
    lastTodaySession,
    isSessionActive,
    onViewImage
}: AdmissionStatusCardProps) => {

    const startSelfie = activeSession?.startSelfie || lastTodaySession?.startSelfie;
    const endSelfie = lastTodaySession?.endSelfie;

    return (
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
                        onPress={() => onViewImage(getFullUrl(startSelfie))}
                    >
                        {getFullUrl(startSelfie) ? (
                            <Image
                                source={{ uri: getFullUrl(startSelfie) as string }}
                                style={styles.miniThumbnail}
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
                        onPress={() => onViewImage(getFullUrl(endSelfie))}
                    >
                        {getFullUrl(endSelfie) ? (
                            <Image
                                source={{ uri: getFullUrl(endSelfie) as string }}
                                style={styles.miniThumbnail}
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
                <Text style={[styles.statusIndicator, { color: colors.secondary }]}>
                    SESSION IN PROGRESS
                </Text>
            )}
            {!isSessionActive && !!checkOutTime && checkOutTime !== "--:--" && (
                <Text style={[styles.statusIndicator, { color: colors.success }]}>
                    LATEST SESSION COMPLETED
                </Text>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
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
    statusIndicator: {
        textAlign: 'center',
        marginTop: 10,
        fontSize: 11,
        fontWeight: '700'
    }
});
