import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { ArrowLeft } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import dayjs from 'dayjs';

interface AttendanceDetailHeaderProps {
    date: string;
}

/**
 * Header component for Attendance Detail screen
 */
export const AttendanceDetailHeader: React.FC<AttendanceDetailHeaderProps> = ({ date }) => {
    const { colors } = useTheme();
    const router = useRouter();

    return (
        <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
                <ArrowLeft size={24} color={colors.text} />
            </TouchableOpacity>
            <View>
                <Text style={[styles.headerTitle, { color: colors.text }]}>
                    Attendance Details
                </Text>
                <Text style={[styles.headerSubtitle, { color: colors.textMuted }]}>
                    {dayjs(date).format("DD MMMM YYYY")}
                </Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingBottom: 10,
        paddingTop: 8,
    },
    backBtn: {
        width: 36,
        height: 36,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 8,
    },
    headerTitle: {
        fontSize: 16,
        fontWeight: '900',
    },
    headerSubtitle: {
        fontSize: 11,
        fontWeight: '600',
    },
});
