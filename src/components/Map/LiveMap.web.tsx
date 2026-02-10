import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { Colors } from '../../constants/colors';

interface LiveMapProps {
    location: {
        latitude: number;
        longitude: number;
        accuracy?: number | null;
    } | null;
    zoomLevel: number;
    centerCoordinate: [number, number];
}

// Web fallback - simple placeholder since react-native-maps doesn't support web
export const LiveMap = ({ location, zoomLevel, centerCoordinate }: LiveMapProps) => {
    return (
        <View style={styles.container}>
            <View style={styles.placeholder}>
                <Text style={styles.text}>📍 Map View</Text>
                {location && (
                    <Text style={styles.coords}>
                        {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
                    </Text>
                )}
                <Text style={styles.note}>
                    Maps are available on mobile devices
                </Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: '#1a1a1a',
    },
    placeholder: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    text: {
        fontSize: 24,
        color: Colors.text,
        marginBottom: 10,
    },
    coords: {
        fontSize: 14,
        color: Colors.textMuted,
        marginBottom: 10,
    },
    note: {
        fontSize: 12,
        color: Colors.textMuted,
        textAlign: 'center',
    },
});

export default LiveMap;
