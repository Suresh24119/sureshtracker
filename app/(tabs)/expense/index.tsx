import React from "react";
import { View, Text, StyleSheet, ActivityIndicator, RefreshControl, FlatList } from "react-native";
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from "expo-router";

// Theme & Context
import { useTheme } from "../../../src/context/ThemeContext";

// Hooks
import { useExpenseHistory } from "../../../src/hooks/useExpenseHistory";

// Components
import {
    ExpenseHistoryHeader,
    ExpenseHistoryPeriodSelector,
    ExpenseHistoryDayCard
} from "../../../src/components/Expense";

export default function ExpenseScreen() {
    const { colors } = useTheme();
    const router = useRouter();

    const {
        selectedMonth,
        setSelectedMonth,
        selectedYear,
        changeYear,
        showPeriodSelector,
        togglePeriodSelector,
        sections,
        loading,
        refreshing,
        onRefresh
    } = useExpenseHistory();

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
                <ExpenseHistoryHeader
                    showPeriodSelector={showPeriodSelector}
                    onTogglePeriod={togglePeriodSelector}
                    onAddExpense={() => router.push('/(tabs)/add-expense')}
                    colors={colors}
                />

                {showPeriodSelector && (
                    <ExpenseHistoryPeriodSelector
                        selectedMonth={selectedMonth}
                        setSelectedMonth={setSelectedMonth}
                        selectedYear={selectedYear}
                        onChangeYear={changeYear}
                        colors={colors}
                    />
                )}

                <FlatList
                    data={sections}
                    keyExtractor={(item) => item.title}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            tintColor={colors.primary}
                        />
                    }
                    renderItem={({ item }) => (
                        <ExpenseHistoryDayCard
                            item={item}
                            colors={colors}
                            onPress={() => router.push({
                                pathname: "/expense/detail",
                                params: { date: item.dateKey }
                            })}
                        />
                    )}
                    contentContainerStyle={styles.listContent}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Text style={[styles.emptyText, { color: colors.textMuted }]}>
                                No expenses found.
                            </Text>
                        </View>
                    }
                />
            </SafeAreaView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    safeArea: { flex: 1 },
    centered: { justifyContent: 'center', alignItems: 'center' },
    listContent: {
        paddingHorizontal: 20,
        paddingBottom: 100,
        paddingTop: 0,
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
