import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Plus, Calendar } from 'lucide-react-native';

interface ExpenseHistoryHeaderProps {
    showPeriodSelector: boolean;
    onTogglePeriod: () => void;
    onAddExpense: () => void;
    colors: any;
}

export const ExpenseHistoryHeader = ({
    showPeriodSelector,
    onTogglePeriod,
    onAddExpense,
    colors
}: ExpenseHistoryHeaderProps) => {
    return (
        <View style={styles.headerRow}>
            <TouchableOpacity
                onPress={onTogglePeriod}
                style={[
                    styles.menuBtn,
                    {
                        borderColor: colors.border,
                        backgroundColor: showPeriodSelector ? colors.primary + '10' : 'transparent'
                    }
                ]}
            >
                <Calendar size={24} color={showPeriodSelector ? colors.primary : colors.text} />
            </TouchableOpacity>

            <View style={{ flex: 1, alignItems: 'center' }}>
                <Text style={[styles.header, { color: colors.text }]}>Expenses</Text>
                <Text style={{ fontSize: 10, color: colors.textMuted, fontWeight: '800' }}>History</Text>
            </View>

            <View style={styles.headerActions}>
                <TouchableOpacity
                    style={[styles.iconBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
                    onPress={onAddExpense}
                >
                    <Plus size={20} color={colors.primary} />
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 20,
    },
    menuBtn: {
        width: 38,
        height: 38,
        borderRadius: 12,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    header: {
        fontSize: 18,
        fontWeight: "900",
        letterSpacing: -0.5
    },
    headerActions: {
        flexDirection: 'row',
        gap: 8,
        marginLeft: 12
    },
    iconBtn: {
        width: 38,
        height: 38,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
    },
});
