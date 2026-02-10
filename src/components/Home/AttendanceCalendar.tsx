import React from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity, ActivityIndicator } from 'react-native';
import { ChevronRight } from 'lucide-react-native';

const { width } = Dimensions.get('window');

interface AttendanceCalendarProps {
    calendarDays: any[];
    colors: any;
    isLoading: boolean;
    onPressViewAll: () => void;
}

export const AttendanceCalendar = ({ calendarDays, colors, isLoading, onPressViewAll }: AttendanceCalendarProps) => {
    return (
        <>
            <TouchableOpacity
                style={[styles.sectionHeader, { marginBottom: 8 }]}
                onPress={onPressViewAll}
                activeOpacity={0.7}
            >
                <View>
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>
                        Attendance Overview
                    </Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    {isLoading && <ActivityIndicator size="small" color={colors.primary} style={{ marginRight: 8 }} />}
                    <ChevronRight size={18} color={colors.primary} />
                </View>
            </TouchableOpacity>

            <View style={[styles.attendanceCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <View style={styles.attendanceGrid}>
                    {calendarDays.map((d, i) => (
                        <View key={i} style={styles.dayContainer}>
                            <Text style={[styles.dayNameText, { color: colors.textMuted }]}>{d.weekday}</Text>
                            <View style={[
                                styles.dayDot,
                                d.status === 'completed' && { backgroundColor: '#34C759' },
                                d.status === 'active' && { backgroundColor: '#FFFFFF', borderWidth: 1.5, borderColor: colors.primary, elevation: 2, shadowColor: colors.primary, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.2, shadowRadius: 2 },
                                d.status === 'absent' && { backgroundColor: '#FF3B30' },
                                d.status === 'upcoming' && { backgroundColor: colors.border + '40' },
                                d.isToday && { borderWidth: 2, borderColor: colors.primary }
                            ]}>
                                <Text style={[
                                    styles.dayText,
                                    d.status === 'active' ? { color: colors.primary } :
                                        d.status === 'upcoming' ? { color: colors.textMuted } : { color: '#fff' },
                                    d.isToday && { fontWeight: '900' }
                                ]}>
                                    {d.day}
                                </Text>
                            </View>
                        </View>
                    ))}
                </View>
                <View style={styles.attendanceLegend}>
                    <LegendItem color="#34C759" label="Done" colors={colors} />
                    <LegendItem color="#FFFFFF" label="In-Progress" colors={colors} border primaryBorder />
                    <LegendItem color="#FF3B30" label="Absent" colors={colors} />
                    <LegendItem color={colors.border + '40'} label="Future" colors={colors} />
                </View>
            </View>
        </>
    );
};

const LegendItem = ({ color, label, colors, border, primaryBorder }: any) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginRight: 12 }}>
        <View style={[
            styles.legendDot,
            { backgroundColor: color },
            border && { borderWidth: 1, borderColor: primaryBorder ? colors.primary : colors.border }
        ]} />
        <Text style={{ fontSize: 9, color: colors.textMuted, fontWeight: '800', textTransform: 'uppercase' }}>{label}</Text>
    </View>
);

const styles = StyleSheet.create({
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        marginBottom: 10
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: '900',
        textTransform: 'uppercase',
        letterSpacing: 0.5
    },
    attendanceCard: {
        marginHorizontal: 20,
        padding: 12,
        borderRadius: 16,
        borderWidth: 1,
        marginBottom: 10,
    },
    attendanceGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'flex-start',
        gap: 8,
    },
    dayContainer: {
        alignItems: 'center',
        width: (width - 80) / 7,
        marginBottom: 6,
    },
    dayNameText: {
        fontSize: 8,
        fontWeight: '700',
        marginBottom: 2
    },
    dayDot: {
        width: 24,
        height: 24,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    dayText: {
        fontSize: 10,
        fontWeight: '900',
    },
    attendanceLegend: {
        flexDirection: 'row',
        marginTop: 10,
        paddingTop: 10,
        borderTopWidth: 1,
        borderTopColor: 'rgba(0,0,0,0.05)',
    },
    legendDot: {
        width: 5,
        height: 5,
        borderRadius: 2,
        marginRight: 6,
    }
});
