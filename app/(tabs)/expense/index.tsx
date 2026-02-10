import React, { useState, useCallback } from "react";
import { useQuery } from '@tanstack/react-query';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, RefreshControl, FlatList } from "react-native";
import { SafeAreaView } from 'react-native-safe-area-context';
import dayjs from "dayjs";
import { Plus, Calendar, ChevronLeft, ChevronRight } from "lucide-react-native";
import { OverflowMenu } from "../../../src/components/Navigation/OverflowMenu";
import { useRouter, useFocusEffect } from "expo-router";
import expenseService, { Expense } from "../../../src/services/expense.service";
import { useTheme } from "../../../src/context/ThemeContext";
import { useAuthStore } from "../../../src/store/auth.store";

interface SectionData {
    title: string;
    dateKey: string;
    data: Expense[];
    total: number;
    hasReceipt?: boolean;
}

const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
];

const groupExpensesByDate = (data: Expense[]): SectionData[] => {
    const groups: { [key: string]: Expense[] } = {};

    data.forEach((item) => {
        const dateKey = dayjs(item.expenseDate).format("YYYY-MM-DD");
        if (!groups[dateKey]) {
            groups[dateKey] = [];
        }
        groups[dateKey].push(item);
    });

    return Object.keys(groups)
        .sort((a, b) => dayjs(b).unix() - dayjs(a).unix())
        .map((date) => ({
            title: dayjs(date).format("DD MMM YYYY"),
            dateKey: date,
            data: groups[date],
            total: groups[date].reduce((sum, item) => sum + item.amount, 0),
            hasReceipt: groups[date].some(item => !!item.receiptUrl)
        }));
};

export default function ExpenseScreen() {
    const { colors } = useTheme();
    const router = useRouter();
    const now = new Date();
    const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
    const [selectedYear, setSelectedYear] = useState(now.getFullYear());
    const [showPeriodSelector, setShowPeriodSelector] = useState(false);
    const { token } = useAuthStore();

    const { data: expenses = [], isLoading: loading, refetch: onRefresh, isRefetching: refreshing } = useQuery({
        queryKey: ['expenses', selectedMonth, selectedYear],
        enabled: !!token,
        queryFn: async () => {
            return await expenseService.fetchExpenses(selectedMonth, selectedYear);
        }
    });

    const changeYear = (delta: number) => setSelectedYear(prev => prev + delta);

    const sections = groupExpensesByDate(expenses);

    if (loading) {
        return (
            <View style={[styles.container, styles.centered, { backgroundColor: colors.background }]}>
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <SafeAreaView style={styles.safeArea} edges={['top']}>
                {/* Modern Header */}
                <View style={styles.headerRow}>
                    <TouchableOpacity
                        onPress={() => setShowPeriodSelector(!showPeriodSelector)}
                        style={[styles.menuBtn, { borderColor: colors.border, backgroundColor: showPeriodSelector ? colors.primary + '10' : 'transparent' }]}
                    >
                        <Calendar size={24} color={showPeriodSelector ? colors.primary : colors.text} />
                    </TouchableOpacity>
                    <View style={{ flex: 1, alignItems: 'center', marginRight: 0 }}>
                        <Text style={[styles.header, { color: colors.text }]}>Expenses</Text>
                        <Text style={{ fontSize: 10, color: colors.textMuted, fontWeight: '800' }}>History</Text>
                    </View>
                    <View style={styles.headerActions}>
                        <TouchableOpacity
                            style={[styles.iconBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
                            onPress={() => router.push('/(tabs)/add-expense')}
                        >
                            <Plus size={20} color={colors.primary} />
                        </TouchableOpacity>
                    </View>
                </View>

                {showPeriodSelector && (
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
                )}

                <FlatList
                    data={sections}
                    keyExtractor={(item) => item.title}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
                    }
                    renderItem={({ item }) => (
                        <TouchableOpacity
                            style={[styles.dayCard, { backgroundColor: '#fff', borderColor: colors.border }]}
                            onPress={() => router.push({
                                pathname: "/expense/detail",
                                params: { date: item.dateKey }
                            })}
                        >
                            <View style={styles.cardHeader}>
                                <View style={{ flex: 1 }}>
                                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                                        <Text style={[styles.cardTitle, { color: colors.text }]}>{item.title}</Text>
                                        <Text style={[styles.cardAmount, { color: colors.error }]}>-₹{item.total.toLocaleString()}</Text>
                                    </View>
                                    <Text style={[styles.itemsCount, { color: colors.textMuted }]}>{item.data.length} Expenses</Text>
                                    <View style={{ height: 1, backgroundColor: colors.border, marginVertical: 8 }} />
                                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4 }}>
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
                    )}
                    contentContainerStyle={styles.listContent}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Text style={[styles.emptyText, { color: colors.textMuted }]}>No expenses found.</Text>
                        </View>
                    }
                />
            </SafeAreaView>

            {/* <OverflowMenu visible={menuVisible} onClose={() => setMenuVisible(false)} /> */}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    safeArea: { flex: 1 },
    centered: { justifyContent: 'center', alignItems: 'center' },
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
    header: { fontSize: 18, fontWeight: "900", letterSpacing: -0.5 },
    headerActions: { flexDirection: 'row', gap: 8, marginLeft: 12 },
    iconBtn: {
        width: 38,
        height: 38,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
    },
    listContent: {
        paddingHorizontal: 20,
        paddingBottom: 100,
        paddingTop: 0,
    },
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
    dayCard: {
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 16,
        marginBottom: 12,
        borderWidth: 1,
        borderLeftWidth: 1,
    },
    cardHeader: {
        flexDirection: "row",
        alignItems: "center",
    },
    dateCircle: {
        width: 36,
        height: 36,
        borderRadius: 10,
        justifyContent: "center",
        alignItems: "center",
        marginRight: 12,
    },
    dateDay: { fontSize: 11, fontWeight: "900" },
    dateMonth: { fontSize: 6, fontWeight: "800", textTransform: "uppercase", letterSpacing: 0.3 },
    cardInfo: { flex: 1 },
    cardTitle: { fontSize: 14, fontWeight: "800" },
    itemsCount: { fontSize: 10, fontWeight: "700", marginTop: 1 },
    amountWrapper: { alignItems: "flex-end" },
    cardAmount: { fontSize: 18, fontWeight: "900" },
    decreasedBadge: {
        backgroundColor: 'rgba(255, 59, 48, 0.1)',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 8,
        marginTop: 2,
    },
    decreasedText: {
        fontSize: 7,
        fontWeight: "800",
        textTransform: "uppercase",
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
    emptyContainer: {
        padding: 40,
        alignItems: 'center',
    },
    emptyText: {
        fontSize: 12,
        fontWeight: '600',
    }
});
