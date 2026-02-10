import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Eye, Camera as CameraIcon } from 'lucide-react-native';
import { Expense } from '../../services/expense.service';
import { getFullUrl } from '../../utils/image.utils';

interface ExpenseItemCardProps {
    item: Expense;
    colors: any;
    onViewImage: (url: string) => void;
}

export const ExpenseItemCard = ({ item, colors, onViewImage }: ExpenseItemCardProps) => {
    return (
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            {/* Image Section */}
            <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => item.receiptUrl && onViewImage(getFullUrl(item.receiptUrl) as string)}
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

                {/* Category Badge Overlay */}
                <View style={[styles.categoryBadgeOverlay, { backgroundColor: colors.surface }]}>
                    <Text style={[styles.categoryText, { color: colors.text }]}>{item.category}</Text>
                </View>

                {/* Amount Badge */}
                <View style={[styles.amountBadge, { backgroundColor: colors.error }]}>
                    <Text style={styles.amountBadgeText}>₹{item.amount.toLocaleString()}</Text>
                </View>
            </TouchableOpacity>

            {/* Info Section */}
            <View style={styles.cardContent}>
                {item.remarks ? (
                    <View style={styles.rationaleContainer}>
                        <Text style={[styles.remarksText, { color: colors.text }]} numberOfLines={2}>
                            {item.remarks}
                        </Text>
                    </View>
                ) : null}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        borderRadius: 12,
        marginBottom: 12,
        elevation: 2,
        borderWidth: 1,
        overflow: 'hidden',
    },
    imageWrapper: {
        width: '100%',
        height: 100,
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
    categoryBadgeOverlay: {
        position: 'absolute',
        top: 8,
        left: 8,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
        elevation: 2,
    },
    categoryText: {
        fontSize: 9,
        fontWeight: "900",
        textTransform: "uppercase",
        letterSpacing: 0.5,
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
    cardContent: {
        paddingHorizontal: 10,
        paddingBottom: 10,
        paddingTop: 8,
    },
    rationaleContainer: {
        borderRadius: 12,
    },
    remarksText: {
        fontSize: 15,
        lineHeight: 18,
        fontWeight: '500',
    },
});
