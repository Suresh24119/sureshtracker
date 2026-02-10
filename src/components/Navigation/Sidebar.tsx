import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Home, Map as MapIcon, UserCheck, Receipt, User, LogOut, Sun, Moon, Monitor } from 'lucide-react-native';
import { useRouter, usePathname } from 'expo-router';
// import { Colors } from '../../constants/colors'; // Removed static import
import { MotiView } from 'moti';
import { useTheme } from '../../context/ThemeContext';
import { useAuthStore } from '../../store/auth.store';
import { getFullUrl } from '../../utils/image.utils';

const MENU_ITEMS = [
    { name: 'home', label: 'Home', icon: Home },
    { name: 'live-map', label: 'Live Map', icon: MapIcon },
    { name: 'expense', label: 'Expense', icon: Receipt },
    { name: 'profile', label: 'Profile', icon: User },
    { name: 'attendance', label: 'Attendance', icon: UserCheck },
];

export const Sidebar = () => {
    const router = useRouter();
    const pathname = usePathname();
    const { colors, theme, setTheme, isDark } = useTheme();
    const { user } = useAuthStore();

    // Helper to check if active
    const isActive = (routeName: string) => {
        if (routeName === 'home' && pathname === '/home') return true;
        return pathname.includes(routeName);
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.surface, borderRightColor: colors.border }]}>
            {/* Logo Area */}
            <View style={styles.logoContainer}>
                <View style={styles.logoIcon}>
                    <MapIcon size={24} color={colors.primary} />
                </View>
                <Text style={[styles.logoText, { color: colors.text }]}>Tracker</Text>
            </View>

            {/* Navigation Items */}
            <View style={styles.navContainer}>
                {MENU_ITEMS.map((item, index) => {
                    const active = isActive(item.name);
                    const Icon = item.icon;

                    return (
                        <TouchableOpacity
                            key={item.name}
                            style={styles.navItem}
                            onPress={() => router.push(`/(tabs)/${item.name}`)}
                        >
                            {active && (
                                <MotiView
                                    from={{ opacity: 0, scale: 0.5 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    style={styles.activeIndicator}
                                    transition={{ type: 'spring', damping: 15 }}
                                />
                            )}
                            <View style={[styles.iconWrapper, active && styles.iconWrapperActive]}>
                                <Icon
                                    size={20}
                                    color={active ? colors.primary : colors.textMuted}
                                />
                            </View>
                            <Text style={[styles.navLabel, { color: active ? colors.primary : colors.textMuted }, active && styles.navLabelActive]}>
                                {item.label}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </View>

            {/* Footer / User Profile & Theme Toggle */}
            <View style={styles.footer}>
                {/* Theme Toggle */}
                <View style={[styles.themeRow, { borderColor: colors.border }]}>
                    <TouchableOpacity
                        style={[styles.themeOption, theme === 'light' && { backgroundColor: colors.background }]}
                        onPress={() => setTheme('light')}
                    >
                        <Sun size={16} color={theme === 'light' ? colors.text : colors.textMuted} />
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.themeOption, theme === 'system' && { backgroundColor: colors.background }]}
                        onPress={() => setTheme('system')}
                    >
                        <Monitor size={16} color={theme === 'system' ? colors.text : colors.textMuted} />
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.themeOption, theme === 'dark' && { backgroundColor: colors.background }]}
                        onPress={() => setTheme('dark')}
                    >
                        <Moon size={16} color={theme === 'dark' ? colors.text : colors.textMuted} />
                    </TouchableOpacity>
                </View>

                <View style={[styles.divider, { backgroundColor: colors.border }]} />

                <TouchableOpacity style={styles.userRow} onPress={() => router.push('/profile')}>
                    <Image
                        source={{ uri: (user?.avatar ? getFullUrl(user.avatar) : "https://i.pravatar.cc/100?u=sales") as string }}
                        style={[styles.avatar, { borderColor: colors.border }]}
                    />
                    <View style={styles.userInfo}>
                        <Text style={[styles.userName, { color: colors.text }]}>{user?.name || 'User'}</Text>
                        <Text style={[styles.userRole, { color: colors.textMuted }]}>{user?.role || 'Sales Representative'}</Text>
                    </View>
                    <LogOut size={16} color={colors.textMuted} />
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: 250,
        borderRightWidth: 1,
        paddingVertical: 20,
        paddingHorizontal: 20,
        height: '100%',
        justifyContent: 'space-between',
    },
    logoContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
        paddingHorizontal: 20,
    },
    logoIcon: {
        width: 40,
        height: 40,
        backgroundColor: 'rgba(0, 122, 255, 0.1)',
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 20,
    },
    logoText: {
        fontSize: 20,
        fontWeight: '900',
        letterSpacing: -0.5,
    },
    navContainer: {
        flex: 1,
        gap: 20,
    },
    navItem: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 20,
        paddingHorizontal: 20,
        borderRadius: 20,
        position: 'relative', // For active indicator absolute
        marginBottom: 20,
    },
    activeIndicator: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 122, 255, 0.08)',
        borderRadius: 20,
        zIndex: -1,
    },
    iconWrapper: {
        marginRight: 20,
    },
    iconWrapperActive: {
        // Optional: add specific style for active icon wrapper
    },
    navLabel: {
        fontSize: 15,
        fontWeight: '600',
    },
    navLabelActive: {
        fontWeight: '700',
    },
    footer: {
        marginTop: 'auto',
    },
    themeRow: {
        flexDirection: 'row',
        marginBottom: 20,
        padding: 20,
        borderRadius: 20,
        borderWidth: 1,
        justifyContent: 'space-between',
    },
    themeOption: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 20,
        borderRadius: 20,
    },
    divider: {
        height: 1,
        marginBottom: 20,
    },
    userRow: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 20,
        borderRadius: 20,
    },
    avatar: {
        width: 36,
        height: 36,
        borderRadius: 20,
        marginRight: 20,
        borderWidth: 1,
    },
    userInfo: {
        flex: 1,
    },
    userName: {
        fontSize: 14,
        fontWeight: '700',
    },
    userRole: {
        fontSize: 11,
        fontWeight: '500',
    },
});
