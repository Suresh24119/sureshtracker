import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MapPin } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';

export const TimelineMap = ({ onPress }: any) => {
    const { colors } = useTheme();

    return (
        <View style={[styles.container, { backgroundColor: colors.surface, borderColor: colors.border }]} onTouchEnd={onPress}>
            <View style={styles.placeholderContent}>
                <MapPin size={48} color={colors.primary} />
                <Text style={[styles.title, { color: colors.text }]}>Map Preview</Text>
                <Text style={[styles.subtitle, { color: colors.textMuted }]}>
                    Interactive maps are optimized for mobile.
                    {'\n'}View on Android or iOS for the full experience.
                </Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        borderRadius: 20,
        borderWidth: 1,
        margin: 20,
        justifyContent: 'center',
        alignItems: 'center',
        borderStyle: 'dashed',
    },
    placeholderContent: {
        alignItems: 'center',
        padding: 20,
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        marginTop: 20,
    },
    subtitle: {
        fontSize: 14,
        textAlign: 'center',
        marginTop: 20,
        lineHeight: 20,
    }
});
