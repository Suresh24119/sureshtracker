import React from 'react';
import {
    StyleSheet,
    View,
    Text,
    TouchableOpacity,
    Pressable,
    Platform,
    Dimensions
} from 'react-native';
import { useRouter } from 'expo-router';
import {
    MoreVertical,
    User as UserIcon,
    Building2,
    Info,
    LogOut
} from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import { useAuthStore } from '../../store/auth.store';
import { useAlert } from '../../context/AlertContext';

interface OverflowMenuProps {
    visible: boolean;
    onClose: () => void;
}

export const OverflowMenu: React.FC<OverflowMenuProps> = ({ visible, onClose }) => {
    const { colors } = useTheme();
    const router = useRouter();
    const logout = useAuthStore((state) => state.logout);
    const { showAlert } = useAlert();

    const handleLogout = () => {
        onClose();
        showAlert(
            'Log Out',
            'Are you sure you want to log out?',
            'warning',
            [
                { text: 'Cancel', style: 'cancel', onPress: () => { } },
                {
                    text: 'Log Out',
                    style: 'destructive',
                    onPress: async () => {
                        await logout();
                        router.replace('/(auth)/login');
                    }
                }
            ]
        );
    };

    if (!visible) return null;

    return (
        <Pressable
            style={styles.modalOverlay}
            onPress={onClose}
        >
            <View style={[styles.menuContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                {/* Branding Header */}
                <View style={styles.brandingHeader}>
                    <View style={styles.brandingTextCol}>
                        <Text style={[styles.companyName, { color: colors.text }]}>RELIANCE</Text>
                        <Text style={[styles.companySubName, { color: colors.primary }]}>EXPRESS</Text>
                    </View>
                    <View style={[styles.brandingLogoIcon, { backgroundColor: colors.primary }]}>
                        <Building2 size={16} color="#fff" />
                    </View>
                </View>

                <View style={[styles.menuDivider, { backgroundColor: colors.background, marginVertical: 10 }]} />

                <TouchableOpacity
                    style={styles.menuItem}
                    onPress={() => {
                        onClose();
                        router.push('/user-info');
                    }}
                >
                    <UserIcon size={20} color={colors.text} />
                    <Text style={[styles.menuItemText, { color: colors.text }]}>User Info</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={styles.menuItem}
                    onPress={() => {
                        onClose();
                        router.push('/company-info');
                    }}
                >
                    <Building2 size={20} color={colors.text} />
                    <Text style={[styles.menuItemText, { color: colors.text }]}>Company Info</Text>
                </TouchableOpacity>

                <View style={[styles.menuDivider, { backgroundColor: colors.background }]} />

                <TouchableOpacity
                    style={styles.menuItem}
                    onPress={handleLogout}
                >
                    <LogOut size={20} color={colors.error} />
                    <Text style={[styles.menuItemText, { color: colors.error }]}>Log Out</Text>
                </TouchableOpacity>

                <View style={[styles.menuDivider, { backgroundColor: colors.background }]} />

                <TouchableOpacity
                    style={styles.menuItem}
                    onPress={onClose}
                >
                    <Info size={20} color={colors.textMuted} />
                    <Text style={[styles.menuItemText, { color: colors.textMuted }]}>App Version 1.2.0</Text>
                </TouchableOpacity>
            </View>
        </Pressable>
    );
};

const styles = StyleSheet.create({
    modalOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.3)',
        zIndex: 1000,
        justifyContent: 'flex-start',
        paddingTop: Platform.OS === 'ios' ? 70 : 60,
        paddingLeft: 20,
    },
    menuContainer: {
        width: 260,
        borderRadius: 20,
        borderWidth: 1,
        padding: 20,
        elevation: 10,
        shadowColor: "#000",
        shadowOpacity: 0.2,
        shadowRadius: 15,
        shadowOffset: { width: 0, height: 10 },
    },
    brandingHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingTop: 20,
    },
    brandingTextCol: {
        alignItems: 'flex-start',
    },
    companyName: {
        fontSize: 14,
        fontWeight: '900',
        letterSpacing: 0.5,
    },
    companySubName: {
        fontSize: 14,
        fontWeight: '900',
        marginTop: -2,
    },
    brandingLogoIcon: {
        width: 36,
        height: 36,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 2,
    },
    menuTitle: {
        fontSize: 14,
        fontWeight: '800',
        textTransform: 'uppercase',
        letterSpacing: 2,
        padding: 20,
        paddingBottom: 20,
        opacity: 0.5,
    },
    menuItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 20,
        borderRadius: 20,
    },
    menuItemText: {
        marginLeft: 20,
        fontSize: 16,
        fontWeight: '700',
    },
    menuDivider: {
        height: 1,
        marginVertical: 20,
        marginHorizontal: 20,
    },
});
