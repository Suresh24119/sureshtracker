import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SectionData } from '../../hooks/useExpenseHistory';

interface ExpenseHistoryDayCardProps {
    item: SectionData;
    colors: any;
    onPress: () => void;
}

export const ExpenseHistoryDayCard = ({ item, colors, onPress }: ExpenseHistoryDayCardProps) => {
    return (
        <TouchableOpacity
            style={[styles.dayCard, { backgroundColor: '#fff', borderColor: colors.border }]}
            onPress={onPress}
        >
            <View style={styles.cardHeader}>
                <View style={{ flex: 1 }}>
                    <View style={styles.topRow}>
                        <Text style={[styles.cardTitle, { color: colors.text }]}>{item.title}</Text>
                        <Text style={[styles.cardAmount, { color: colors.error }]}>-₹{item.total.toLocaleString()}</Text>
                    </View>
                    <Text style={[styles.itemsCount, { color: colors.textMuted }]}>{item.data.length} Expenses</Text>

                    <View style={[styles.divider, { backgroundColor: colors.border }]} />

                    <View style={styles.categoryContainer}>
                        {Array.from(new Set(item.data.map(e => e.category)))
                            .filter(cat => cat.toLowerCase() !== 'misc')
                            .slice(0, 3)
                            .map((category, idx) => (
                                <View key={idx} style={[styles.categoryChip, { backgroundColor: colors.primary + '15' }]}>
                                    <Text style={[styles.categoryChipText, { color: colors.primary }]}>{category}</Text>
                                </View>
                            ))}
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    dayCard: {
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 16,
        marginBottom: 12,
        borderWidth: 1,
    },
    cardHeader: {
        flexDirection: "row",
        alignItems: "center",
    },
    topRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    cardTitle: {
        fontSize: 14,
        fontWeight: "800"
    },
    cardAmount: {
        fontSize: 18,
        fontWeight: "900"
    },
    itemsCount: {
        fontSize: 10,
        fontWeight: "700",
        marginTop: 1
    },
    divider: {
        height: 1,
        marginVertical: 8
    },
    categoryContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 4
    },
    categoryChip: {
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 6,
    },
    categoryChipText: {
        fontSize: 9,
        fontWeight: "800",
        textTransform: "uppercase",
    },
});
