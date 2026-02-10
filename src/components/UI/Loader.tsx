import React from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { Colors } from '../../constants/colors';
import { MotiView } from 'moti';

interface LoaderProps {
    fullScreen?: boolean;
    size?: 'small' | 'large';
    color?: string;
}

export const Loader = ({ fullScreen, size = 'large', color = Colors.primary }: LoaderProps) => {
    const content = (
        <View style={[styles.container, fullScreen && styles.fullScreen]}>
            <MotiView
                from={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring' }}
            >
                <ActivityIndicator size={size} color={color} />
            </MotiView>
        </View>
    );

    return content;
};

const styles = StyleSheet.create({
    container: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    fullScreen: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.5)',
        zIndex: 999,
    },
});

export default Loader;
