import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

/**
 * Footer component displaying version and copyright information
 */
export const CompanyFooter: React.FC = () => {
    const { colors } = useTheme();

    return (
        <View style={styles.footer}>
            <Text style={[styles.version, { color: colors.textMuted }]}>
                Version 1.2.0 (Stable)
            </Text>
            <Text style={[styles.copyright, { color: colors.textMuted }]}>
                © 2026 Antigravity. All rights reserved.
            </Text>
        </View>
    );
};

const styles = StyleSheet.create({
    footer: {
        marginTop: 20,
        alignItems: 'center',
    },
    version: {
        fontSize: 10,
        fontWeight: '800',
    },
    copyright: {
        fontSize: 8,
        marginTop: 4,
        fontWeight: '700',
    },
});
