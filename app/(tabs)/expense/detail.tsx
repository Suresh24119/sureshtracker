import React from "react";
import { View, Text, StyleSheet, FlatList, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";

// Theme & Context
import { useTheme } from "../../../src/context/ThemeContext";

// Hooks
import { useExpenseDetail } from "../../../src/hooks/useExpenseDetail";

// Components
import { ExpenseDetailHeader, ExpenseItemCard, ExpenseImageModal } from "../../../src/components/Expense";

export default function ExpenseDetailScreen() {
    const { colors } = useTheme();
    const router = useRouter();

    const {
        date,
        dayExpenses,
        loading,
        dailyTotal,
        selectedImage,
        modalVisible,
        setModalVisible,
        handleViewImage
    } = useExpenseDetail();

    if (loading) {
        return (
            <View style={[styles.container, styles.centered]}>
                <ActivityIndicator size="large" color={colors.primary} />
            </View>
        );
    }

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <ExpenseDetailHeader
                date={date}
                total={dailyTotal}
                colors={colors}
                onBack={() => router.back()}
            />

            <FlatList
                data={dayExpenses}
                keyExtractor={(item) => item._id}
                renderItem={({ item }) => (
                    <ExpenseItemCard
                        item={item}
                        colors={colors}
                        onViewImage={handleViewImage}
                    />
                )}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={
                    <Text style={[styles.emptyText, { color: colors.textMuted }]}>
                        No expenses found for this day.
                    </Text>
                }
            />

            <ExpenseImageModal
                visible={modalVisible}
                imageUri={selectedImage}
                onClose={() => setModalVisible(false)}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    centered: { justifyContent: "center", alignItems: "center" },
    listContent: {
        padding: 16,
        paddingTop: 16,
    },
    emptyText: {
        textAlign: "center",
        marginTop: 50,
        fontSize: 14,
        fontWeight: "600",
    },
});
