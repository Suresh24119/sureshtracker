import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, RefreshControl } from 'react-native';
import { MotiView } from 'moti';
import {
    Home,
    Briefcase,
    Car,
    MapPin,
    Navigation,
    Dumbbell,
    MoreVertical,
    Coffee,
    Map as MapIcon,
    Locate
} from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { TimelineItem } from './TimelineItem';
import { ActivitySegment } from '../../utils/geo.utils';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../context/ThemeContext';

export const TimelineList = ({ segments, isLoading, refetch, isDesktop }: any) => {
    const { colors, isDark } = useTheme();

    const TimelineTransit = ({ segment, isLast }: { segment: ActivitySegment; isLast: boolean }) => {
        const router = useRouter();

        const handlePress = () => {
            router.push({
                pathname: '/history',
                params: { segment: JSON.stringify(segment) }
            });
        };

        const formatTime = (ts: number) => new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        return (
            <View style={styles.row}>
                <View style={styles.line}>
                    <View style={[styles.circleActive, { backgroundColor: colors.primary, shadowColor: colors.primary }]}>
                        <Car {...{ size: 18, color: '#fff' } as any} />
                    </View>
                    {!isLast && <View style={[styles.verticalLineActive, { backgroundColor: colors.primary }]} />}
                </View>

                <MotiView
                    from={{ opacity: 0, translateX: 20 }}
                    animate={{ opacity: 1, translateX: 0 }}
                    style={[styles.card, styles.activeCard, { backgroundColor: colors.surface, borderColor: colors.primary }]}>
                    <View style={styles.cardHeader}>
                        <Text style={[styles.cardTitle, { color: colors.text }]}>Movement Segment</Text>
                        <View style={[styles.badgeBlue, { backgroundColor: isDark ? 'rgba(10, 132, 255, 0.2)' : 'rgba(0, 122, 255, 0.1)' }]}>
                            <Text style={[styles.badgeBlueText, { color: colors.primary }]}>TRANSIT</Text>
                        </View>
                    </View>

                    <Text style={[styles.time, { color: colors.textMuted }]}>{formatTime(segment.startTime)} - {formatTime(segment.endTime)}</Text>

                    <View style={styles.mapContainer}>
                        <Image
                            source={{ uri: 'https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&w=500&q=80' }}
                            style={styles.mapPreview}
                        />
                        <LinearGradient
                            colors={['transparent', 'rgba(0,0,0,0.5)']}
                            style={StyleSheet.absoluteFill}
                        />
                    </View>

                    <View style={styles.rowBetween}>
                        <Text style={[styles.activeMeta, { color: colors.text }]}>{segment.duration} • {((segment.distance || 0) / 1000).toFixed(2)} km</Text>
                        <TouchableOpacity onPress={handlePress}>
                            <Text style={[styles.link, { color: colors.primary }]}>Details →</Text>
                        </TouchableOpacity>
                    </View>
                </MotiView>
            </View>
        );
    };

    const TimelineLive = () => (
        <View style={styles.row}>
            <View style={styles.line}>
                <MotiView
                    from={{ scale: 1, opacity: 0.5 }}
                    animate={{ scale: 1.5, opacity: 0 }}
                    transition={{ loop: true, type: 'timing', duration: 1500 }}
                    style={styles.livePulse}
                />
                <View style={styles.liveDot} />
            </View>

            <MotiView
                from={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                style={[styles.liveCard, { backgroundColor: isDark ? 'rgba(0, 122, 255, 0.15)' : 'rgba(0, 122, 255, 0.08)', borderColor: 'rgba(0, 122, 255, 0.2)' }]}
            >
                <View style={styles.cardHeader}>
                    <Text style={[styles.liveTitle, { color: colors.primary }]}>Current Location</Text>
                    <View style={[styles.liveBadge, { backgroundColor: colors.primary }]}>
                        <Text style={styles.liveBadgeText}>LIVE</Text>
                    </View>
                </View>

                <Text style={[styles.liveText, { color: colors.primary }]}>Actively Tracking</Text>
                <View style={styles.metaRow}>
                    <Navigation {...{ size: 12, color: colors.primary } as any} />
                    <Text style={[styles.liveMeta, { color: colors.textMuted }]}>
                        <Text style={[styles.boldBlue, { color: colors.primary }]}>Real-time updates</Text> • Secured
                    </Text>
                </View>
            </MotiView>
        </View>
    );

    return (
        <ScrollView
            contentContainerStyle={styles.timelineContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
                <RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor={Colors.primary} />
            }
            style={[isDesktop && styles.timelineListDesktop]}
        >
            {segments.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Navigation {...{ size: 48, color: colors.border } as any} />
                    <Text style={[styles.emptyText, { color: colors.text }]}>No activity recorded</Text>
                    <Text style={[styles.emptySubtext, { color: colors.textMuted }]}>Your daily movements will appear here.</Text>
                </View>
            ) : (
                segments.map((seg: any, idx: number) => {
                    const isLast = idx === segments.length - 1;
                    if (seg.type === 'TRANSIT') {
                        return <TimelineTransit key={seg.id} segment={seg} isLast={isLast} />;
                    }
                    const getIconForTitle = (title: string) => {
                        const t = title.toLowerCase();
                        if (t.includes('home')) return Home;
                        if (t.includes('office') || t.includes('work')) return Briefcase;
                        if (t.includes('gym')) return Dumbbell;
                        if (t.includes('coffee') || t.includes('cafe') || t.includes('starbucks') || t.includes('breakfast')) return Coffee;
                        if (t.includes('restaurant') || t.includes('dinner') || t.includes('food')) return Coffee;
                        return MapPin;
                    };

                    const formatTimeRange = (start: number, end: number) => {
                        const s = new Date(start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                        const e = new Date(end).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                        return `${s} - ${e}`;
                    };

                    return (
                        <TimelineItem
                            key={seg.id}
                            icon={getIconForTitle(seg.title)}
                            title={seg.title}
                            badge={seg.type === 'STAY' ? 'STAY' : 'VISIT'}
                            time={formatTimeRange(seg.startTime, seg.endTime)}
                            duration={`Stayed ${seg.duration}`}
                            address={seg.address}
                            safe={seg.title.includes('Home') || seg.title.includes('Office')}
                            isLast={isLast}
                            mapPreview="https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&w=500&q=80"
                        />
                    );
                })
            )}

            <TimelineLive />

            <View style={{ height: 40 }} />
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    timelineContent: {
        paddingHorizontal: 20,
    },
    timelineListDesktop: {
        flex: 1,
        paddingHorizontal: 0,
    },
    row: {
        flexDirection: 'row',
        marginBottom: 20,
    },
    line: {
        width: 50,
        alignItems: 'center',
    },
    circleActive: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: Colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 2,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
    },
    verticalLineActive: {
        position: 'absolute',
        top: 40,
        bottom: -20,
        width: 2,
        backgroundColor: Colors.primary,
        opacity: 0.3,
        zIndex: 1,
    },
    card: {
        flex: 1,
        backgroundColor: Colors.surface,
        padding: 20,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    activeCard: {
        borderColor: Colors.primary,
        borderLeftWidth: 4,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 8,
    },
    cardTitle: {
        color: Colors.text,
        fontSize: 16,
        fontWeight: 'bold',
        flex: 1,
    },
    time: {
        fontSize: 12,
        color: Colors.textMuted,
        marginTop: 4,
        fontWeight: '600',
    },
    badgeBlue: {
        backgroundColor: 'rgba(0, 122, 255, 0.1)',
        paddingHorizontal: 20,
        paddingVertical: 5,
        borderRadius: 20,
        marginLeft: 20,
    },
    badgeBlueText: {
        color: Colors.primary,
        fontSize: 10,
        fontWeight: '800',
    },
    mapContainer: {
        height: 100,
        borderRadius: 20,
        overflow: 'hidden',
        marginVertical: 20,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    mapPreview: {
        width: '100%',
        height: '100%',
    },
    rowBetween: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    activeMeta: {
        color: Colors.text,
        fontSize: 13,
        fontWeight: '600',
    },
    link: {
        color: Colors.primary,
        fontSize: 13,
        fontWeight: '700',
    },
    liveDot: {
        width: 12,
        height: 12,
        borderRadius: 20,
        backgroundColor: Colors.primary,
        marginTop: 14,
        zIndex: 2,
    },
    livePulse: {
        position: 'absolute',
        top: 14,
        width: 12,
        height: 12,
        borderRadius: 20,
        backgroundColor: Colors.primary,
        zIndex: 1,
    },
    liveCard: {
        flex: 1,
        backgroundColor: 'rgba(0, 122, 255, 0.08)',
        padding: 20,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: 'rgba(0, 122, 255, 0.2)',
    },
    liveTitle: {
        color: Colors.primary,
        fontSize: 16,
        fontWeight: '800',
        flex: 1,
    },
    liveBadge: {
        backgroundColor: Colors.primary,
        paddingHorizontal: 20,
        paddingVertical: 5,
        borderRadius: 20,
    },
    liveBadgeText: {
        color: '#fff',
        fontSize: 10,
        fontWeight: '800',
    },
    liveText: {
        color: Colors.primary,
        fontSize: 14,
        fontWeight: '600',
        marginVertical: 20,
    },
    liveMeta: {
        fontSize: 13,
        color: Colors.textMuted,
        marginLeft: 6,
    },
    boldBlue: {
        color: Colors.primary,
        fontWeight: '700',
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    emptyContainer: {
        alignItems: 'center',
        paddingVertical: 60,
    },
    emptyText: {
        color: Colors.text,
        fontSize: 18,
        fontWeight: '700',
        marginTop: 20,
    },
    emptySubtext: {
        color: Colors.textMuted,
        fontSize: 14,
        marginTop: 8,
    }
});
