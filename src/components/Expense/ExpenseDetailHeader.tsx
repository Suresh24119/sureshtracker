import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { ArrowLeft } from 'lucide-react-native';
import dayjs from 'dayjs';

interface ExpenseDetailHeaderProps {
    date: string;
    total: number;
    colors: any;
    onBack: () => void;
}

export const ExpenseDetailHeader = ({ date, total, colors, onBack }: ExpenseDetailHeaderProps) => {
    return (
        <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
            <TouchableOpacity onPress={onBack} style={styles.backBtn}>
                <ArrowLeft size={24} color={colors.text} />
            </TouchableOpacity>
            <View style={{ flex: 1 }}>
                <Text style={[styles.headerTitle, { color: colors.text }]}>
                    {dayjs(date).isValid() ? dayjs(date).format("DD MMM YYYY") : "Daily Summary"}
                </Text>
                <Text style={[styles.headerSubtitle, { color: colors.textMuted }]}>Expense Itemization</Text>
            </View>
            <View style={styles.headerRight}>
                <View style={{ alignItems: 'flex-end' }}>
                    <Text style={[styles.totalAmount, { color: colors.error }]}>-₹{total.toLocaleString()}</Text>
                    <Text style={{ fontSize: 10, color: colors.error, fontWeight: '700' }}>Daily Expenses</Text>
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    header: {
        flexDirection: "row",
        alignItems: "center",
        padding: 16,
        borderBottomWidth: 1,
        paddingTop: 40,
    },
    backBtn: {
        marginRight: 12,
        padding: 4,
    },
    headerTitle: {
        fontSize: 16,
        fontWeight: "bold",
    },
    headerSubtitle: {
        fontSize: 11,
        fontWeight: "600",
    },
    headerRight: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'flex-end',
    },
    totalAmount: {
        fontSize: 16,
        fontWeight: "900",
    },
});
