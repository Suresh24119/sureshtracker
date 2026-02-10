import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';

const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
];

interface PeriodSelectorProps {
    selectedMonth: number;
    setSelectedMonth: (month: number) => void;
    selectedYear: number;
    changeYear: (delta: number) => void;
    colors: any;
}

export const PeriodSelector = ({ selectedMonth, setSelectedMonth, selectedYear, changeYear, colors }: PeriodSelectorProps) => {
    return (
        <View style={styles.periodSelector}>
            <View style={styles.yearRow}>
                <TouchableOpacity onPress={() => changeYear(-1)}>
                    <ChevronLeft size={20} color={colors.primary} />
                </TouchableOpacity>
                <Text style={[styles.yearText, { color: colors.text }]}>{selectedYear}</Text>
                <TouchableOpacity onPress={() => changeYear(1)}>
                    <ChevronRight size={20} color={colors.primary} />
                </TouchableOpacity>
            </View>

            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.monthScroll}
            >
                {MONTHS.map((m, i) => (
                    <TouchableOpacity
                        key={m}
                        onPress={() => setSelectedMonth(i + 1)}
                        style={[
                            styles.monthChip,
                            { borderColor: colors.border },
                            selectedMonth === i + 1 && { backgroundColor: colors.primary, borderColor: colors.primary }
                        ]}
                    >
                        <Text style={[
                            styles.monthChipText,
                            { color: colors.textMuted },
                            selectedMonth === i + 1 && { color: '#fff' }
                        ]}>
                            {m.substring(0, 3)}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({
    periodSelector: {
        paddingHorizontal: 20,
        marginBottom: 10,
    },
    yearRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 8,
        backgroundColor: 'rgba(0,0,0,0.03)',
        padding: 10,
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
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 10,
        borderWidth: 1,
        marginRight: 8,
    },
    monthChipText: {
        fontSize: 11,
        fontWeight: '700',
    },
});
