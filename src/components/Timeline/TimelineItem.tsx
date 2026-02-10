import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../context/ThemeContext';
import { MotiView } from 'moti';
import { MapPin, Clock, CheckCircle2 } from 'lucide-react-native';

interface TimelineItemProps {
    icon: any;
    title: string;
    badge: string;
    time: string;
    duration?: string;
    address?: string;
    safe?: boolean;
    isLast?: boolean;
    mapPreview?: string;
}

export const TimelineItem = ({
    icon: Icon,
    title,
    badge,
    time,
    duration,
    address,
    safe,
    isLast,
    mapPreview,
}: TimelineItemProps) => {
    const { colors } = useTheme();

    return (
        <View style={styles.row}>
            <View style={styles.line}>
                <View style={[styles.circle, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <Icon {...{ size: 18, color: colors.primary } as any} />
                </View>
                {!isLast && <View style={[styles.verticalLine, { backgroundColor: colors.border }]} />}
            </View>

            <MotiView
                from={{ opacity: 0, translateX: 20 }}
                animate={{ opacity: 1, translateX: 0 }}
                style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
            >
                <View style={styles.cardHeader}>
                    <View style={styles.titleContainer}>
                        <Text style={[styles.cardTitle, { color: colors.text }]}>{title}</Text>
                        <Text style={[styles.timeText, { color: colors.textMuted }]}>{time}</Text>
                    </View>
                    <View style={[styles.badge, { backgroundColor: colors.primary + '15' }]}>
                        <Text style={[styles.badgeText, { color: colors.primary }]}>{badge}</Text>
                    </View>
                </View>

                <View style={styles.addressRow}>
                    <MapPin {...{ size: 14, color: colors.textMuted } as any} />
                    <Text style={[styles.addressText, { color: colors.textMuted }]} numberOfLines={1}>
                        {address || 'Location detected'}
                    </Text>
                </View>

                {safe && (
                    <View style={[styles.safeTag, { backgroundColor: colors.success + '10' }]}>
                        <CheckCircle2 {...{ size: 12, color: colors.success } as any} />
                        <Text style={[styles.safeTagText, { color: colors.success }]}>TRUSTED LOCATION</Text>
                    </View>
                )}

                {mapPreview && (
                    <View style={[styles.mapContainer, { borderColor: colors.border }]}>
                        <Image
                            source={{ uri: mapPreview }}
                            style={styles.mapPreview}
                        />
                    </View>
                )}

                {duration && (
                    <View style={styles.footerRow}>
                        <Clock {...{ size: 12, color: colors.textMuted } as any} />
                        <Text style={[styles.durationText, { color: colors.textMuted }]}>{duration}</Text>
                    </View>
                )}
            </MotiView>
        </View>
    );
};

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        marginBottom: 20,
    },
    line: {
        width: 50,
        alignItems: 'center',
    },
    circle: {
        width: 40,
        height: 40,
        borderRadius: 20,
        borderWidth: 1,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 2,
    },
    verticalLine: {
        position: 'absolute',
        top: 40,
        bottom: -20,
        width: 2,
        zIndex: 1,
    },
    card: {
        flex: 1,
        padding: 20,
        borderRadius: 20,
        borderWidth: 1,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    titleContainer: {
        flex: 1,
    },
    cardTitle: {
        fontSize: 16,
        fontWeight: '800',
        letterSpacing: -0.3,
    },
    timeText: {
        fontSize: 12,
        fontWeight: '600',
        marginTop: 2,
    },
    badge: {
        paddingHorizontal: 20,
        paddingVertical: 5,
        borderRadius: 20,
        marginLeft: 20,
    },
    badgeText: {
        fontSize: 9,
        fontWeight: '900',
        textTransform: 'uppercase',
    },
    addressRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 20,
        opacity: 0.8,
    },
    addressText: {
        fontSize: 13,
        marginLeft: 20,
        flex: 1,
    },
    safeTag: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 20,
        paddingHorizontal: 20,
        paddingVertical: 5,
        borderRadius: 20,
        alignSelf: 'flex-start',
    },
    safeTagText: {
        fontSize: 10,
        fontWeight: '800',
        marginLeft: 6,
        letterSpacing: 0.5,
    },
    mapContainer: {
        height: 120,
        borderRadius: 20,
        overflow: 'hidden',
        marginTop: 20,
        borderWidth: 1,
    },
    mapPreview: {
        width: '100%',
        height: '100%',
    },
    footerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 20,
        paddingTop: 20,
        borderTopWidth: 1,
        borderTopColor: 'rgba(150,150,150,0.1)',
    },
    durationText: {
        fontSize: 12,
        fontWeight: '600',
        marginLeft: 20,
    },
});

export default TimelineItem;
