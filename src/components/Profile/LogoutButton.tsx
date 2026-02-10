import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { LogOut } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';

interface LogoutButtonProps {
    onPress: () => void;
}

/**
 * Logout button component
 */
export const LogoutButton: React.FC<LogoutButtonProps> = ({ onPress }) => {
    const { colors } = useTheme();

    return (
        <TouchableOpacity
            style={[styles.logoutBtn, { borderColor: colors.error }]}
            onPress={onPress}
        >
            <LogOut size={20} color={colors.error} />
            <Text style={[styles.logoutText, { color: colors.error }]}>
                Sign Out
            </Text>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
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
    logoutText: {
        fontSize: 14,
        fontWeight: '900',
    },
});
