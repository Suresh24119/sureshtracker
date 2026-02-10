import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { Camera } from 'lucide-react-native';
import { getFullUrl } from '../../utils/image.utils';

interface ProfileAvatarProps {
    user: any;
    loading: boolean;
    onPress: () => void;
    colors: any;
}

export const ProfileAvatar = ({ user, loading, onPress, colors }: ProfileAvatarProps) => {
    return (
        <View style={styles.profileSection}>
            <TouchableOpacity style={styles.avatarContainer} onPress={onPress} disabled={loading}>
                <Image
                    source={{
                        uri: (user?.avatar ? getFullUrl(user.avatar) : "https://i.pravatar.cc/150?u=sales") as string
                    }}
                    style={[styles.avatar, { borderColor: colors.primary }]}
                />
                <View style={[styles.cameraOverlay, { backgroundColor: colors.primary }]}>
                    {loading ? (
                        <ActivityIndicator size="small" color="#fff" />
                    ) : (
                        <Camera size={14} color="#fff" />
                    )}
                </View>
            </TouchableOpacity>
            <Text style={[styles.name, { color: colors.text }]}>{user?.name}</Text>
            <Text style={[styles.role, { color: colors.textMuted }]}>
                {user?.role?.toUpperCase() || 'SALESMAN'}
            </Text>
        </View>
    );
};

const styles = StyleSheet.create({
    profileSection: {
        alignItems: 'center',
        marginBottom: 20,
    },
    avatarContainer: {
        marginBottom: 12,
        position: 'relative',
    },
    avatar: { width: 90, height: 90, borderRadius: 30, borderWidth: 3 },
    cameraOverlay: {
        position: 'absolute',
        bottom: -4,
        right: -4,
        width: 32,
        height: 32,
        borderRadius: 16,
        borderWidth: 3,
        borderColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
    },
    name: { fontSize: 20, fontWeight: '900', marginBottom: 2 },
    role: { fontSize: 12, fontWeight: '800', letterSpacing: 1 },
});
