import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';

interface AddExpenseHeaderProps {
    onBack: () => void;
    colors: any;
}

export const AddExpenseHeader = ({ onBack, colors }: AddExpenseHeaderProps) => {
    return (
        <View style={styles.headerRow}>
            <TouchableOpacity onPress={onBack} style={styles.backBtn}>
                <ChevronLeft size={24} color={colors.text} />
            </TouchableOpacity>
            <View style={{ flex: 1, alignItems: 'center', marginRight: 44 }}>
                <Text style={[styles.title, { color: colors.text }]}>Add Expense</Text>
                <Text style={{ fontSize: 10, color: colors.textMuted, fontWeight: '700' }}>New Transaction</Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
        paddingTop: 8,
        paddingHorizontal: 20,
    },
    backBtn: {
        marginRight: 10,
    },
    title: {
        fontSize: 16,
        fontWeight: "900"
    },
});
