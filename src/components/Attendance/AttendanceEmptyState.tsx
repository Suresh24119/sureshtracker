import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Calendar as CalendarIcon } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';

interface EmptyStateProps {
    message?: string;
}

/**
 * Empty state component for when no attendance sessions are found
 */
export const AttendanceEmptyState: React.FC<EmptyStateProps> = ({
    message = 'No sessions recorded for this date.'
}) => {
    const { colors } = useTheme();

    return (
        <View style={styles.emptyState}>
            <CalendarIcon size={40} color={colors.border} />
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>
                {message}
            </Text>
        </View>
    );
};

const styles = StyleSheet.create({
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 50,
        gap: 12,
    },
    emptyText: {
        fontSize: 14,
        fontWeight: '500',
    },
});
