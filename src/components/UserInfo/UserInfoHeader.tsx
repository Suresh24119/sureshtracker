import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';

interface UserInfoHeaderProps {
    title?: string;
    subtitle?: string;
}

/**
 * Header component for User Info screen
 */
export const UserInfoHeader: React.FC<UserInfoHeaderProps> = ({
    title = 'User Information',
    subtitle = 'Personal Profile'
}) => {
    const { colors } = useTheme();
    const router = useRouter();

    return (
        <View style={styles.header}>
            <TouchableOpacity
                onPress={() => router.back()}
                style={[styles.backBtn, { borderColor: colors.border }]}
            >
                <ChevronLeft size={24} color={colors.text} />
            </TouchableOpacity>
            <View style={styles.titleContainer}>
                <Text style={[styles.headerTitle, { color: colors.text }]}>
                    {title}
                </Text>
                <Text style={[styles.subtitle, { color: colors.textMuted }]}>
                    {subtitle}
                </Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 10,
    },
    backBtn: {
        width: 36,
        height: 36,
        borderRadius: 10,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    titleContainer: {
        flex: 1,
        alignItems: 'center',
        marginRight: 44,
    },
    headerTitle: {
        fontSize: 16,
        fontWeight: '900',
    },
    subtitle: {
        fontSize: 10,
        fontWeight: '700',
    },
});
