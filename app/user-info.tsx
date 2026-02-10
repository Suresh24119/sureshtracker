import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ChevronLeft, User, Mail, Phone, MapPin, Briefcase, Calendar } from 'lucide-react-native';
import { useTheme } from '../src/context/ThemeContext';
import { useAuthStore } from '../src/store/auth.store';
import dayjs from 'dayjs';
import { getFullUrl } from '../src/utils/image.utils';

export default function UserInfoScreen() {
    const { colors, isDark } = useTheme();
    const router = useRouter();
    const { user } = useAuthStore();

    const infoItems = [
        { label: 'Full Name', value: user?.name, icon: User },
        { label: 'Email Address', value: user?.email, icon: Mail },
        { label: 'Phone Number', value: user?.phone || '+91 98765 43210', icon: Phone },
        { label: 'Role', value: user?.role || 'Sales Representative', icon: Briefcase },
        { label: 'Location', value: 'Bangalore, India', icon: MapPin },
        { label: 'Joined', value: dayjs(user?.createdAt || new Date()).format('MMMM YYYY'), icon: Calendar },
    ];

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={[styles.backBtn, { borderColor: colors.border }]}>
                    <ChevronLeft size={24} color={colors.text} />
                </TouchableOpacity>
                <View style={{ flex: 1, alignItems: 'center', marginRight: 44 }}>
                    <Text style={[styles.headerTitle, { color: colors.text }]}>User Information</Text>
                    <Text style={{ fontSize: 10, color: colors.textMuted, fontWeight: '700' }}>Personal Profile</Text>
                </View>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                <View style={styles.profileSection}>
                    <View style={styles.avatarContainer}>
                        <Image
                            source={{ uri: (user?.avatar ? getFullUrl(user.avatar) : "https://i.pravatar.cc/150?u=sales") as string }}
                            style={[styles.avatar, { borderColor: colors.primary }]}
                        />
                    </View>
                    <Text style={[styles.name, { color: colors.text }]}>{user?.name}</Text>
                    <Text style={[styles.role, { color: colors.textMuted }]}>{user?.role?.toUpperCase() || 'SALESMAN'}</Text>
                </View>

                <View style={[styles.infoCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    {infoItems.map((item, index) => (
                        <View key={index} style={[styles.infoItem, index < infoItems.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.background }]}>
                            <View style={[styles.iconContainer, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)' }]}>
                                <item.icon size={20} color={colors.primary} />
                            </View>
                            <View style={styles.itemContent}>
                                <Text style={[styles.itemLabel, { color: colors.textMuted }]}>{item.label}</Text>
                                <Text style={[styles.itemValue, { color: colors.text }]}>{item.value}</Text>
                            </View>
                        </View>
                    ))}
                </View>

                <TouchableOpacity
                    style={[styles.editBtn, { backgroundColor: colors.primary }]}
                    onPress={() => alert('Profile editing is restricted by admin.')}
                >
                    <Text style={styles.editBtnText}>Request Information Update</Text>
                </TouchableOpacity>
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
        marginBottom: 15,
        paddingVertical: 10,
    },
    avatarContainer: {
        marginBottom: 10,
        elevation: 4,
    },
    avatar: { width: 70, height: 70, borderRadius: 20, borderWidth: 2 },
    name: { fontSize: 18, fontWeight: '900', marginBottom: 2 },
    role: { fontSize: 11, fontWeight: '800', letterSpacing: 1 },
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
    itemContent: { flex: 1 },
    itemLabel: { fontSize: 10, fontWeight: '700', marginBottom: 1 },
    itemValue: { fontSize: 13, fontWeight: '800' },
    editBtn: {
        padding: 14,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    editBtnText: { color: '#fff', fontSize: 13, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 0.5 },
});
