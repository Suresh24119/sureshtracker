import React from 'react';
import { View, StyleSheet } from 'react-native';
import { MotiView } from 'moti';
import { useTheme } from '../../context/ThemeContext';

interface NeuralStatusLineProps {
    isActive: boolean;
}

export const NeuralStatusLine = ({ isActive }: NeuralStatusLineProps) => {
    const { colors } = useTheme();

    if (!isActive) return <View style={[styles.line, { backgroundColor: colors.border, opacity: 0.3 }]} />;

    return (
        <View style={styles.container}>
            <MotiView
                from={{ opacity: 0.3, scaleX: 0.8 }}
                animate={{ opacity: 1, scaleX: 1 }}
                transition={{
                    type: 'timing',
                    duration: 1500,
                    loop: true,
                    repeatReverse: true,
                }}
                style={[styles.line, { backgroundColor: colors.success }]}
            />
            <MotiView
                from={{ opacity: 0 }}
                animate={{ opacity: 0.5 }}
                transition={{
                    type: 'timing',
                    duration: 2000,
                    loop: true,
                    repeatReverse: true,
                }}
                style={[styles.glow, { backgroundColor: colors.success }]}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        height: 2,
        width: '100%',
        position: 'relative',
    },
    line: {
        height: 2,
        width: '100%',
    },
    glow: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        height: 4,
        marginTop: -1,
        borderRadius: 2,
        opacity: 0.5,
    }
});
