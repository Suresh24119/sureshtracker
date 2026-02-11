
import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { useLiveTracking } from '../../hooks/useLiveTracking';
import { Colors } from '../../constants/colors';
import { Play, Square } from 'lucide-react-native';

const { width } = Dimensions.get('window');

export const LiveTrackingScreen = () => {
    const {
        mapRef,
        location,
        routeCoords,
        stats,
        isTracking,
        startTracking,
        stopTracking
    } = useLiveTracking();

    // Auto-start on mount if desired, otherwise user presses Start
    // Auto-start on mount if desired, otherwise user presses Start
    useEffect(() => {
        startTracking();
        return () => { stopTracking(); };
    }, []);

    return (
        <View style={styles.container}>
            {/* MAP */}
            <MapView
                ref={mapRef}
                style={styles.map}
                provider={PROVIDER_GOOGLE}
                showsUserLocation={true}
                showsMyLocationButton={true}
                initialRegion={{
                    latitude: 37.78825,
                    longitude: -122.4324,
                    latitudeDelta: 0.0922,
                    longitudeDelta: 0.0421,
                }}
            >
                {routeCoords.length > 0 && (
                    <Polyline
                        coordinates={routeCoords}
                        strokeWidth={4}
                        strokeColor={Colors.primary}
                    />
                )}
            </MapView>

            {/* INFO PANEL */}
            <View style={styles.infoPanel}>
                <View style={styles.statItem}>
                    <Text style={styles.statLabel}>Distance</Text>
                    <Text style={styles.statValue}>{stats.distance.toFixed(2)} km</Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.statItem}>
                    <Text style={styles.statLabel}>Duration</Text>
                    <Text style={styles.statValue}>{stats.duration} min</Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.statItem}>
                    <Text style={styles.statLabel}>Status</Text>
                    <Text style={[styles.statValue, { color: isTracking ? Colors.success : Colors.textMuted }]}>
                        {isTracking ? 'LIVE' : 'STOPPED'}
                    </Text>
                </View>
            </View>

            {/* CONTROLS */}
            <View style={styles.controlsContainer}>
                {!isTracking ? (
                    <TouchableOpacity style={[styles.btn, styles.startBtn]} onPress={startTracking}>
                        <Play size={24} color="#fff" fill="#fff" />
                        <Text style={styles.btnText}>Start Tracking</Text>
                    </TouchableOpacity>
                ) : (
                    <TouchableOpacity style={[styles.btn, styles.stopBtn]} onPress={stopTracking}>
                        <Square size={24} color="#fff" fill="#fff" />
                        <Text style={styles.btnText}>End Work</Text>
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    map: {
        flex: 1,
    },
    infoPanel: {
        position: 'absolute',
        top: 60,
        left: 20,
        right: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        padding: 16,
        borderRadius: 16,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 5,
    },
    statItem: {
        alignItems: 'center',
        flex: 1,
    },
    statLabel: {
        fontSize: 11,
        color: Colors.textMuted,
        textTransform: 'uppercase',
        fontWeight: '700',
        marginBottom: 4,
    },
    statValue: {
        fontSize: 16,
        fontWeight: '800',
        color: Colors.text,
    },
    divider: {
        width: 1,
        height: 30,
        backgroundColor: Colors.border,
    },
    controlsContainer: {
        position: 'absolute',
        bottom: 40,
        left: 24,
        right: 24,
    },
    btn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 16,
        borderRadius: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.2,
        shadowRadius: 16,
        elevation: 8,
    },
    startBtn: {
        backgroundColor: Colors.primary,
    },
    stopBtn: {
        backgroundColor: Colors.error,
    },
    btnText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
        marginLeft: 10,
    },
});
