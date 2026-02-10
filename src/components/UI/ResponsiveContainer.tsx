import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { useResponsive } from '../../hooks/useResponsive';

interface ResponsiveContainerProps {
    children: React.ReactNode;
    style?: ViewStyle;
    maxWidth?: number;
}

export const ResponsiveContainer = ({
    children,
    style,
    maxWidth = 1200,
}: ResponsiveContainerProps) => {
    const { isDesktop } = useResponsive();

    return (
        <View style={[styles.container, style]}>
            <View
                style={[
                    styles.content,
                    isDesktop && { maxWidth, alignSelf: 'center', width: '100%' },
                ]}
            >
                {children}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    content: {
        flex: 1,
    },
});
