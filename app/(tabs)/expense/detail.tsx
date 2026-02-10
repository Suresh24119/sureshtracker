import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, FlatList, ActivityIndicator, Image, TouchableOpacity, Modal } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import dayjs from "dayjs";
import { ArrowLeft, MapPin, Receipt, MessageCircle, X, Eye, Camera as CameraIcon } from "lucide-react-native";
import expenseService, { Expense } from "../../../src/services/expense.service";
import { useTheme } from "../../../src/context/ThemeContext";
import { useQuery } from "@tanstack/react-query";
import api from "../../../src/services/api.service";
import { ENDPOINTS } from "../../../src/constants/api";
import { useAuthStore } from "../../../src/store/auth.store";
import { getFullUrl } from "../../../src/utils/image.utils";

export default function ExpenseDetailScreen() {
    const { colors } = useTheme();
    const { date } = useLocalSearchParams();
    const router = useRouter();
    const { token } = useAuthStore();
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [modalVisible, setModalVisible] = useState(false);
    // Fetch Global Stats for Allowance
    const { data: statsData } = useQuery({
        queryKey: ['dailyStats'],
        enabled: !!token,
        queryFn: async () => {
            const res = await api.get(ENDPOINTS.STATS_DAILY);
            return res.data.data;
        }
    });

    // Fetch Day Specific Expenses
    const { data: dayExpenses = [], isLoading: expensesLoading } = useQuery({
        queryKey: ['dayExpenses', date],
        enabled: !!date && !!token,
        queryFn: async () => {
            const allExpenses = await expenseService.fetchExpenses();
            return allExpenses.filter(
                (e: Expense) => dayjs(e.expenseDate).format("YYYY-MM-DD") === date
            );
        }
    });

    const allowance = statsData?.allowance || 10000;
    const totalSpent = statsData?.totalSpent || 0;
    const globalRemaining = statsData?.remainingBalance ?? (allowance - totalSpent);

    const total = dayExpenses.reduce((sum: number, item: Expense) => sum + item.amount, 0);

    if (expensesLoading) {
        return (
            <View style={[styles.container, styles.centered]}>
                <ActivityIndicator size="large" color="#0984e3" />
            </View>
        );
    }



    return (
        <View style={styles.container}>
            {/* Custom Header */}
            <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                    <ArrowLeft size={24} color={colors.text} />
                </TouchableOpacity>
                <View style={{ flex: 1 }}>
                    <Text style={[styles.headerTitle, { color: colors.text }]}>
                        {dayjs(date as string).isValid() ? dayjs(date as string).format("DD MMM YYYY") : "Daily Summary"}
                    </Text>
                    <Text style={[styles.headerSubtitle, { color: colors.textMuted }]}>Expense Itemization</Text>
                </View>
                <View style={[styles.headerRight, { justifyContent: 'flex-end' }]}>
                    <View style={{ alignItems: 'flex-end' }}>
                        <Text style={[styles.totalAmount, { color: colors.error }]}>-₹{total.toLocaleString()}</Text>
                        <Text style={{ fontSize: 10, color: colors.error, fontWeight: '700' }}>Daily Expenses</Text>
                    </View>
                </View>
            </View>


            <FlatList
                data={dayExpenses}
                keyExtractor={(item) => item._id}
                renderItem={({ item }) => (
                    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>

                        {/* 🖼️ Image Section - Clickable */}
                        <TouchableOpacity
                            activeOpacity={0.9}
                            onPress={() => {
                                if (item.receiptUrl) {
                                    setSelectedImage(getFullUrl(item.receiptUrl) as string);
                                    setModalVisible(true);
                                }
                            }}
                            style={styles.imageWrapper}
                        >
                            {item.receiptUrl ? (
                                <>
                                    <Image
                                        source={{ uri: getFullUrl(item.receiptUrl) as string }}
                                        style={styles.cardHeaderImage}
                                        resizeMode="cover"
                                    />
                                    <View style={styles.eyeOverlay}>
                                        <Eye size={16} color="#fff" />
                                    </View>
                                </>
                            ) : (
                                <View style={[styles.placeholderImage, { backgroundColor: colors.background, flex: 1 }]}>
                                    <CameraIcon size={24} color={colors.textMuted} opacity={0.3} />
                                    <Text style={[styles.placeholderText, { color: colors.textMuted, opacity: 0.5 }]}>No Receipt Uploaded</Text>
                                </View>
                            )}

                            {/* Category Badge Overlay (Left) */}
                            <View style={[styles.categoryBadgeOverlay, { backgroundColor: colors.surface }]}>
                                <Text style={[styles.categoryText, { color: colors.text }]}>{item.category}</Text>
                            </View>

                            {/* Amount Badge (Right) */}
                            <View style={[styles.amountBadge, { backgroundColor: colors.error }]}>
                                <Text style={styles.amountBadgeText}>₹{item.amount.toLocaleString()}</Text>
                            </View>
                        </TouchableOpacity>

                        {/* 📝 Info Section */}
                        <View style={styles.cardContent}>


                            {/* Rationale Section - Conditional and Compact */}
                            {item.remarks ? (
                                <View style={styles.rationaleContainer}>
                                    <Text style={[styles.remarksText, { color: colors.text }]} numberOfLines={2}>
                                        <Text style={{ fontWeight: '700', color: colors.primary }}> </Text>
                                        {item.remarks}
                                    </Text>
                                </View>
                            ) : null}
                        </View>
                    </View>
                )}
                contentContainerStyle={styles.listContent}
                ListEmptyComponent={<Text style={[styles.emptyText, { color: colors.textMuted }]}>No expenses found for this day.</Text>}
            />

            {/* Image Viewer Modal */}
            <Modal
                visible={modalVisible}
                transparent={true}
                animationType="none"
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <TouchableOpacity
                        style={styles.modalCloseBtn}
                        onPress={() => setModalVisible(false)}
                    >
                        <X size={28} color="#fff" />
                    </TouchableOpacity>

                    <View style={styles.modalContent}>
                        {!!selectedImage && (
                            <Image
                                source={{ uri: selectedImage }}
                                style={styles.fullImage}
                                resizeMode="contain"
                            />
                        )}
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    centered: { justifyContent: "center", alignItems: "center" },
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
    },
    totalAmount: {
        fontSize: 16,
        fontWeight: "900",
    },
    impactCard: {
        margin: 16,
        padding: 10,
        borderRadius: 10,
        borderWidth: 1,
        elevation: 1,
    },
    impactRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    impactCol: {
        flex: 1,
        alignItems: 'center',
    },
    impactDivider: {
        width: 1,
        height: 20,
        backgroundColor: 'rgba(0,0,0,0.1)',
    },
    impactLabel: {
        fontSize: 8,
        fontWeight: "800",
        textTransform: "uppercase",
        letterSpacing: 0.4,
        marginBottom: 4,
    },
    impactValue: {
        fontSize: 14,
        fontWeight: "900",
    },
    balanceBarContainer: {
        height: 5,
        borderRadius: 10,
        overflow: 'hidden',
        marginBottom: 8,
    },
    balanceBar: {
        height: '100%',
    },
    impactNote: {
        fontSize: 8,
        fontWeight: "700",
        textAlign: 'center',
    },
    listContent: {
        padding: 16,
        paddingTop: 0,
    },
    card: {
        borderRadius: 12,
        marginBottom: 12,
        elevation: 2,
        borderWidth: 1,
        overflow: 'hidden',
    },
    categoryBadgeOverlay: {
        position: 'absolute',
        top: 8,
        left: 8,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
        elevation: 2,
    },
    imageWrapper: {
        width: '100%',
        height: 100, // Compact height
        position: 'relative',
    },
    cardHeaderImage: {
        width: '100%',
        height: '100%',
    },
    placeholderImage: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    placeholderText: {
        fontSize: 12,
        fontWeight: 'bold',
        marginTop: 2,
    },
    amountBadge: {
        position: 'absolute',
        top: 12,
        right: 12,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
    },
    amountBadgeText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '900',
    },
    eyeOverlay: {
        position: 'absolute',
        bottom: 12,
        right: 12,
        backgroundColor: 'rgba(0,0,0,0.4)',
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
    },
    cardContent: {
        paddingHorizontal: 10,
        paddingBottom: 10,
        paddingTop: 2,
    },
    titleRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    itemTitle: {
        fontSize: 16,
        fontWeight: "900",
        letterSpacing: -0.5,
    },
    categoryBadge: {
        paddingHorizontal: 8,
        paddingVertical: 3,
        borderRadius: 6,
        alignSelf: 'flex-start',
    },
    categoryText: {
        fontSize: 9,
        fontWeight: "900",
        textTransform: "uppercase",
        letterSpacing: 0.5,
    },
    timeText: {
        fontSize: 10,
        fontWeight: "700",
    },
    statusBadge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 8,
    },
    statusText: {
        fontSize: 9,
        fontWeight: "900",
        textTransform: 'uppercase',
    },
    rationaleContainer: {
        borderRadius: 12,
    },
    rationaleHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 6,
    },
    rationaleTitle: {
        fontSize: 9,
        fontWeight: '900',
        textTransform: 'uppercase',
        marginLeft: 6,
        letterSpacing: 0.5,
    },
    remarksText: {
        fontSize: 15,
        lineHeight: 18,
        fontWeight: '500',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.9)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalCloseBtn: {
        position: 'absolute',
        top: 50,
        right: 20,
        zIndex: 10,
        padding: 10,
    },
    modalContent: {
        width: '100%',
        height: '80%',
        justifyContent: 'center',
        alignItems: 'center',
    },
    fullImage: {
        width: '95%',
        height: '100%',
    },
    emptyText: {
        textAlign: "center",
        marginTop: 50,
        fontSize: 14,
        fontWeight: "600",
    },
    inlineAmount: {
        fontSize: 10,
        fontWeight: "900",
        marginBottom: 2,
    },
});
