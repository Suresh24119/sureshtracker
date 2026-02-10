import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { useTheme } from '../../context/ThemeContext';

interface VersionFooterProps {
    version?: string;
    build?: string;
}

/**
 * Version footer component displaying app version and build number
 */
export const VersionFooter: React.FC<VersionFooterProps> = ({
    version = '1.2.0',
    build = '42'
}) => {
    const { colors } = useTheme();

    return (
        <Text style={[styles.versionText, { color: colors.textMuted }]}>
            Version {version} (Build {build})
        </Text>
    );
};

const styles = StyleSheet.create({
    versionText: {
        textAlign: 'center',
        marginTop: 30,
        fontSize: 10,
        fontWeight: '700',
        opacity: 0.5,
    },
});
