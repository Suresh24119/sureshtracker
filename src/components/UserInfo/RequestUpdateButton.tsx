import React from 'react';
import { TouchableOpacity, Text, StyleSheet, Alert } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

interface RequestUpdateButtonProps {
    onPress?: () => void;
}

/**
 * Button component for requesting information updates
 */
export const RequestUpdateButton: React.FC<RequestUpdateButtonProps> = ({ onPress }) => {
    const { colors } = useTheme();

    const handlePress = () => {
        if (onPress) {
            onPress();
        } else {
            Alert.alert(
                'Action Restricted',
                'Profile editing is restricted by admin.'
            );
        }
    };

    return (
        <TouchableOpacity
            style={[styles.editBtn, { backgroundColor: colors.primary }]}
            onPress={handlePress}
        >
            <Text style={styles.editBtnText}>
                Request Information Update
            </Text>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    editBtn: {
        padding: 14,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    editBtnText: {
        color: '#fff',
        fontSize: 13,
        fontWeight: '900',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
});
