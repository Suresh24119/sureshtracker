import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

interface InfoItem {
    icon: any;
    label: string;
    value: string;
}

interface UserInfoCardProps {
    infoItems: InfoItem[];
}

/**
 * Card component displaying user information items
 */
export const UserInfoCard: React.FC<UserInfoCardProps> = ({ infoItems }) => {
    const { colors, isDark } = useTheme();

    return (
        <View style={[styles.infoCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            {infoItems.map((item, index) => (
                <View
                    key={index}
                    style={[
                        styles.infoItem,
                        index < infoItems.length - 1 && {
                            borderBottomWidth: 1,
                            borderBottomColor: colors.background
                        }
                    ]}
                >
                    <View style={[
                        styles.iconContainer,
                        { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)' }
                    ]}>
                        <item.icon size={20} color={colors.primary} />
                    </View>
                    <View style={styles.itemContent}>
                        <Text style={[styles.itemLabel, { color: colors.textMuted }]}>
                            {item.label}
                        </Text>
                        <Text style={[styles.itemValue, { color: colors.text }]}>
                            {item.value}
                        </Text>
                    </View>
                </View>
            ))}
        </View>
    );
};

const styles = StyleSheet.create({
    infoCard: {
        borderRadius: 12,
        borderWidth: 1,
        padding: 4,
        marginBottom: 12,
    },
    infoItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
    },
    iconContainer: {
        width: 32,
        height: 32,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    itemContent: {
        flex: 1,
    },
    itemLabel: {
        fontSize: 10,
        fontWeight: '700',
        marginBottom: 1,
    },
    itemValue: {
        fontSize: 13,
        fontWeight: '800',
    },
});
