import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ChevronLeft, User, Mail, Phone, MapPin, Briefcase, Calendar, Camera, LogOut } from 'lucide-react-native';
import { useTheme } from '../src/context/ThemeContext';
import { useAuthStore } from '../src/store/auth.store';
import dayjs from 'dayjs';
import { getFullUrl, compressImage } from '../src/utils/image.utils';
import * as ImagePicker from 'expo-image-picker';
import { userService } from '../src/services/user.service';

export default function ProfileScreen() {
    const { colors, isDark } = useTheme();
    const router = useRouter();
    const { user, updateUser, logout } = useAuthStore();
    const [loading, setLoading] = useState(false);

    const handleLogout = () => {
        Alert.alert(
            "Logout",
            "Are you sure you want to logout?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Logout", style: "destructive", onPress: async () => {
                        await logout();
                        router.replace('/(auth)/login');
                    }
                }
            ]
        );
    };

    const pickImage = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert("Permission denied", "We need camera roll permissions to change your avatar.");
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'] as any,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.5,
        });

        if (!result.canceled) {
            uploadAvatar(result.assets[0].uri);
        }
    };

    const takePhoto = async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert("Permission denied", "We need camera permissions to take a photo.");
            return;
        }

        const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.5,
        });

        if (!result.canceled) {
            uploadAvatar(result.assets[0].uri);
        }
    };

    const uploadAvatar = async (uri: string) => {
        setLoading(true);
        try {
            const compressedUri = await compressImage(uri);
            const updatedUser = await userService.uploadAvatar(compressedUri);

            // Update local store
            await updateUser({ avatar: updatedUser.avatar });

            Alert.alert("Success", "Avatar updated successfully!");
        } catch (error) {
            console.error('Avatar upload failed:', error);
            Alert.alert("Error", "Failed to upload avatar. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const showImageOptions = () => {
        Alert.alert(
            "Profile Photo",
            "Change your profile picture",
            [
                { text: "Take Photo", onPress: takePhoto },
                { text: "Choose from Gallery", onPress: pickImage },
                { text: "Cancel", style: "cancel" }
            ]
        );
    };

    const infoItems = [
        { label: 'Full Name', value: user?.name, icon: User },
        { label: 'Email Address', value: user?.email, icon: Mail },
        { label: 'Phone Number', value: user?.phone || 'Not provided', icon: Phone },
        { label: 'Role', value: user?.role || 'Sales Representative', icon: Briefcase },
        { label: 'Joined', value: dayjs(user?.createdAt || new Date()).format('MMMM YYYY'), icon: Calendar },
    ];

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={[styles.backBtn, { borderColor: colors.border }]}>
                    <ChevronLeft size={24} color={colors.text} />
                </TouchableOpacity>
                <View style={{ flex: 1, alignItems: 'center', marginRight: 44 }}>
                    <Text style={[styles.headerTitle, { color: colors.text }]}>Settings & Profile</Text>
                </View>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                <View style={styles.profileSection}>
                    <TouchableOpacity style={styles.avatarContainer} onPress={showImageOptions} disabled={loading}>
                        <Image
                            source={{ uri: (user?.avatar ? getFullUrl(user.avatar) : "https://i.pravatar.cc/150?u=sales") as string }}
                            style={[styles.avatar, { borderColor: colors.primary }]}
                        />
                        <View style={[styles.cameraOverlay, { backgroundColor: colors.primary }]}>
                            {loading ? <ActivityIndicator size="small" color="#fff" /> : <Camera size={14} color="#fff" />}
                        </View>
                    </TouchableOpacity>
                    <Text style={[styles.name, { color: colors.text }]}>{user?.name}</Text>
                    <Text style={[styles.role, { color: colors.textMuted }]}>{user?.role?.toUpperCase() || 'SALESMAN'}</Text>
                </View>

                <View style={[styles.infoCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>Personal Information</Text>
                    {infoItems.map((item, index) => (
                        <View key={index} style={[styles.infoItem, index < infoItems.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.background }]}>
                            <View style={[styles.iconContainer, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)' }]}>
                                <item.icon size={18} color={colors.primary} />
                            </View>
                            <View style={styles.itemContent}>
                                <Text style={[styles.itemLabel, { color: colors.textMuted }]}>{item.label}</Text>
                                <Text style={[styles.itemValue, { color: colors.text }]}>{item.value}</Text>
                            </View>
                        </View>
                    ))}
                </View>

                <TouchableOpacity
                    style={[styles.logoutBtn, { borderColor: colors.error }]}
                    onPress={handleLogout}
                >
                    <LogOut size={20} color={colors.error} />
                    <Text style={[styles.logoutText, { color: colors.error }]}>Sign Out</Text>
                </TouchableOpacity>

                <Text style={[styles.versionText, { color: colors.textMuted }]}>Version 1.2.0 (Build 42)</Text>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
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
    headerTitle: { fontSize: 16, fontWeight: '900' },
    scrollContent: { paddingHorizontal: 20, paddingBottom: 40, paddingTop: 10 },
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
    sectionTitle: { fontSize: 13, fontWeight: '900', marginHorizontal: 15, marginTop: 15, marginBottom: 10, textTransform: 'uppercase', opacity: 0.6 },
    infoCard: {
        borderRadius: 16,
        borderWidth: 1,
        paddingBottom: 10,
        marginBottom: 20,
    },
    infoItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 15,
    },
    iconContainer: {
        width: 36,
        height: 36,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 15,
    },
    itemContent: { flex: 1 },
    itemLabel: { fontSize: 10, fontWeight: '700', marginBottom: 2, textTransform: 'uppercase', opacity: 0.6 },
    itemValue: { fontSize: 14, fontWeight: '800' },
    logoutBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        borderRadius: 12,
        borderWidth: 1,
        borderStyle: 'dashed',
        marginTop: 10,
        gap: 10,
    },
    logoutText: { fontSize: 14, fontWeight: '900' },
    versionText: {
        textAlign: 'center',
        marginTop: 30,
        fontSize: 10,
        fontWeight: '700',
        opacity: 0.5,
    },
});
