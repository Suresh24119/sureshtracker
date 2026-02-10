import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList } from 'react-native';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';

const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
];

interface ExpenseHistoryPeriodSelectorProps {
    selectedMonth: number;
    setSelectedMonth: (month: number) => void;
    selectedYear: number;
    onChangeYear: (delta: number) => void;
    colors: any;
}

export const ExpenseHistoryPeriodSelector = ({
    selectedMonth,
    setSelectedMonth,
    selectedYear,
    onChangeYear,
    colors
}: ExpenseHistoryPeriodSelectorProps) => {
    return (
        <View style={styles.periodSelector}>
            <View style={styles.yearRow}>
                <TouchableOpacity onPress={() => onChangeYear(-1)}>
                    <ChevronLeft size={20} color={colors.primary} />
                </TouchableOpacity>
                <Text style={[styles.yearText, { color: colors.text }]}>{selectedYear}</Text>
                <TouchableOpacity onPress={() => onChangeYear(1)}>
                    <ChevronRight size={20} color={colors.primary} />
                </TouchableOpacity>
            </View>

            <FlatList
                horizontal
                data={MONTHS}
                showsHorizontalScrollIndicator={false}
                keyExtractor={(item) => item}
                contentContainerStyle={styles.monthScroll}
                renderItem={({ item, index }) => (
                    <TouchableOpacity
                        onPress={() => setSelectedMonth(index + 1)}
                        style={[
                            styles.monthChip,
                            { borderColor: colors.border },
                            selectedMonth === index + 1 && { backgroundColor: colors.primary, borderColor: colors.primary }
                        ]}
                    >
                        <Text style={[
                            styles.monthChipText,
                            { color: colors.textMuted },
                            selectedMonth === index + 1 && { color: '#fff' }
                        ]}>
                            {item.substring(0, 3)}
                        </Text>
                    </TouchableOpacity>
                )}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    periodSelector: {
        paddingHorizontal: 20,
        marginBottom: 15,
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.05)',
        paddingBottom: 15,
    },
    yearRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 10,
        backgroundColor: 'rgba(0,0,0,0.03)',
        padding: 8,
        borderRadius: 12,
    },
    yearText: {
        fontSize: 16,
        fontWeight: '900',
        letterSpacing: 1,
    },
    monthScroll: {
        paddingRight: 20,
    },
    monthChip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 12,
        borderWidth: 1,
        marginRight: 8,
        backgroundColor: '#fff',
    },
    monthChipText: {
        fontSize: 12,
        fontWeight: '800',
        textTransform: 'uppercase',
    },
});
