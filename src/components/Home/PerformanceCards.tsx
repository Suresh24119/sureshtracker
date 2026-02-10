import React from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { CheckCircle, Clock, TrendingUp } from 'lucide-react-native';

interface PerformanceCardsProps {
    performance: {
        allowance: number;
        totalSpent: number;
        remainingBalance: number;
        globalSpent: number;
        presentDays: number;
        inProgressDays: number;
    };
    colors: any;
    isLoading: boolean;
}

export const PerformanceCards = ({ performance, colors, isLoading }: PerformanceCardsProps) => {
    return (
        <>
            <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>Performance Overview</Text>
                {isLoading && <ActivityIndicator size="small" color={colors.primary} style={{ marginLeft: 10 }} />}
            </View>

            <View style={styles.allowanceRow}>
                <View style={[styles.balanceCard, { backgroundColor: colors.primary, borderColor: colors.primary }]}>
                    <Text style={styles.balanceLabel}>Amount Left</Text>
                    <Text style={styles.balanceValue}>₹{performance.remainingBalance.toLocaleString()}</Text>
                    <View style={styles.allowanceFooter}>
                        <Text style={styles.allowanceInfo}>
                            ₹{performance.allowance.toLocaleString()} - ₹{performance.totalSpent.toLocaleString()} = ₹{performance.remainingBalance.toLocaleString()}
                        </Text>
                    </View>
                </View>
            </View>

            <View style={styles.miniStatsRow}>
                <View style={[styles.miniStatCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <CheckCircle size={14} color="#34C759" />
                    <Text style={[styles.miniStatValue, { color: colors.text }]}>{performance.presentDays}</Text>
                    <Text style={[styles.miniStatLabel, { color: colors.textMuted }]}>Present</Text>
                </View>
                <View style={[styles.miniStatCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <Clock size={14} color={colors.primary} />
                    <Text style={[styles.miniStatValue, { color: colors.text }]}>{performance.inProgressDays}</Text>
                    <Text style={[styles.miniStatLabel, { color: colors.textMuted }]}>In Progress</Text>
                </View>
                <View style={[styles.miniStatCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <TrendingUp size={14} color="#5856D6" />
                    <Text style={[styles.miniStatValue, { color: colors.text }]}>₹{performance.globalSpent.toLocaleString()}</Text>
                    <Text style={[styles.miniStatLabel, { color: colors.textMuted }]}>Global Spent</Text>
                </View>
            </View>
        </>
    );
};

const styles = StyleSheet.create({
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        marginBottom: 10,
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: '900',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    allowanceRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginHorizontal: 20,
        marginBottom: 10,
    },
    balanceCard: {
        flex: 1,
        padding: 12,
        borderRadius: 16,
        elevation: 2,
    },
    balanceLabel: {
        color: 'rgba(255,255,255,0.8)',
        fontSize: 9,
        fontWeight: '800',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginBottom: 6,
    },
    balanceValue: {
        color: '#fff',
        fontSize: 20,
        fontWeight: '900',
        marginBottom: 8,
    },
    allowanceFooter: {
        borderTopWidth: 1,
        borderTopColor: 'rgba(255,255,255,0.15)',
        paddingTop: 6,
    },
    allowanceInfo: {
        color: '#fff',
        fontSize: 8,
        fontWeight: '600',
    },
    miniStatsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 10,
        marginHorizontal: 20,
        marginBottom: 15,
    },
    miniStatCard: {
        flex: 1,
        padding: 10,
        borderRadius: 14,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    miniStatValue: {
        fontSize: 14,
        fontWeight: '900',
        marginTop: 4,
    },
    miniStatLabel: {
        fontSize: 8,
        fontWeight: '800',
        textTransform: 'uppercase',
        marginTop: 1,
    }
});
