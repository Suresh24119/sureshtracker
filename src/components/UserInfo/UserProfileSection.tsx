import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { getFullUrl } from '../../utils/image.utils';

interface User {
    name?: string;
    role?: string;
    avatar?: string;
}

interface UserProfileSectionProps {
    user: User | null;
}

/**
 * Profile section component displaying user avatar, name, and role
 */
export const UserProfileSection: React.FC<UserProfileSectionProps> = ({ user }) => {
    const { colors } = useTheme();

    const avatarUrl = user?.avatar
        ? getFullUrl(user.avatar)
        : "https://i.pravatar.cc/150?u=sales";

    return (
        <View style={styles.profileSection}>
            <View style={styles.avatarContainer}>
                <Image
                    source={{ uri: avatarUrl as string }}
                    style={[styles.avatar, { borderColor: colors.primary }]}
                />
            </View>
            <Text style={[styles.name, { color: colors.text }]}>
                {user?.name}
            </Text>
            <Text style={[styles.role, { color: colors.textMuted }]}>
                {user?.role?.toUpperCase() || 'SALESMAN'}
            </Text>
        </View>
    );
};

const styles = StyleSheet.create({
    profileSection: {
        alignItems: 'center',
        marginBottom: 15,
        paddingVertical: 10,
    },
    avatarContainer: {
        marginBottom: 10,
        elevation: 4,
    },
    avatar: {
        width: 70,
        height: 70,
        borderRadius: 20,
        borderWidth: 2,
    },
    name: {
        fontSize: 18,
        fontWeight: '900',
        marginBottom: 2,
    },
    role: {
        fontSize: 11,
        fontWeight: '800',
        letterSpacing: 1,
    },
});
