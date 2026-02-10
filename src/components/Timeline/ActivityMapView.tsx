import React, { useMemo } from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { MapPin, ShoppingCart, Clock, LogOut, Plus } from 'lucide-react-native';
import { useRouter } from 'expo-router';

const { width } = Dimensions.get('window');

interface ActivityMapViewProps {
    activities: any[];
    colors: any;
    isDark: boolean;
    onMarkerPress: (activity: any) => void;
}

export default function ActivityMapView({ activities, colors, isDark, onMarkerPress }: ActivityMapViewProps) {
    const router = useRouter();

    // Extract coordinates from activities
    const markers = useMemo(() => {
        return activities
            .map((activity) => {
                let coordinate = null;

                // Extract coordinates based on activity type
                if (activity.type === 'visit' || activity.type === 'order') {
                    // GeoJSON format: [longitude, latitude]
                    const coords = activity.data?.location?.coordinates;
                    if (coords && coords.length === 2) {
                        coordinate = {
                            latitude: coords[1],
                            longitude: coords[0]
                        };
                    }
                } else if (activity.type === 'punch-in') {
                    // Attendance start location
                    const loc = activity.data?.startLocation;
                    if (loc?.latitude && loc?.longitude) {
                        coordinate = {
                            latitude: loc.latitude,
                            longitude: loc.longitude
                        };
                    }
                } else if (activity.type === 'punch-out') {
                    // Attendance end location
                    const loc = activity.data?.endLocation;
                    if (loc?.latitude && loc?.longitude) {
                        coordinate = {
                            latitude: loc.latitude,
                            longitude: loc.longitude
                        };
                    }
                }

                if (coordinate) {
                    return {
                        ...activity,
                        coordinate
                    };
                }
                return null;
            })
            .filter(Boolean);
    }, [activities]);

    // Create polyline coordinates (route)
    const routeCoordinates = useMemo(() => {
        // Sort by timestamp to show chronological route
        const sorted = [...markers].sort((a, b) =>
            new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
        );
        return sorted.map(m => m.coordinate);
    }, [markers]);

    // Calculate initial region to fit all markers
    const initialRegion = useMemo(() => {
        if (markers.length === 0) {
            // Default to a location if no markers
            return {
                latitude: 37.78825,
                longitude: -122.4324,
                latitudeDelta: 0.0922,
                longitudeDelta: 0.0421,
            };
        }

        const lats = markers.map(m => m.coordinate.latitude);
        const lngs = markers.map(m => m.coordinate.longitude);

        const minLat = Math.min(...lats);
        const maxLat = Math.max(...lats);
        const minLng = Math.min(...lngs);
        const maxLng = Math.max(...lngs);

        const centerLat = (minLat + maxLat) / 2;
        const centerLng = (minLng + maxLng) / 2;

        const deltaLat = (maxLat - minLat) * 1.5 || 0.01; // Add padding
        const deltaLng = (maxLng - minLng) * 1.5 || 0.01;

        return {
            latitude: centerLat,
            longitude: centerLng,
            latitudeDelta: Math.max(deltaLat, 0.01),
            longitudeDelta: Math.max(deltaLng, 0.01),
        };
    }, [markers]);

    const getMarkerColor = (type: string) => {
        switch (type) {
            case 'visit': return '#3b82f6'; // Blue
            case 'order': return '#10b981'; // Green
            case 'punch-in': return '#2563eb'; // Dark Blue
            case 'punch-out': return '#f59e0b'; // Orange
            default: return colors.primary;
        }
    };

    if (markers.length === 0) {
        return (
            <View style={[styles.emptyContainer, { backgroundColor: colors.surface }]}>
                <MapPin size={32} color={colors.textMuted} />
                <Text style={[styles.emptyText, { color: colors.textMuted }]}>
                    No location data available for this period
                </Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <MapView
                provider={PROVIDER_GOOGLE}
                style={styles.map}
                initialRegion={initialRegion}
                customMapStyle={isDark ? darkMapStyle : []}
            >
                {/* Route Polyline */}
                {routeCoordinates.length > 1 && (
                    <Polyline
                        coordinates={routeCoordinates}
                        strokeColor={colors.primary}
                        strokeWidth={3}
                        lineDashPattern={[1]}
                    />
                )}

                {/* Activity Markers */}
                {markers.map((activity, index) => (
                    <Marker
                        key={activity.id}
                        coordinate={activity.coordinate}
                        onPress={() => onMarkerPress(activity)}
                        pinColor={getMarkerColor(activity.type)}
                    >
                        <View style={[styles.markerContainer, { backgroundColor: getMarkerColor(activity.type) }]}>
                            <Text style={styles.markerText}>{index + 1}</Text>
                        </View>
                    </Marker>
                ))}
            </MapView>

            {/* Floating Action Button - New Visit */}
            <TouchableOpacity
                style={[styles.fab, { backgroundColor: colors.primary }]}
                onPress={() => router.push('/(tabs)/live-map')}
                activeOpacity={0.8}
            >
                <Plus size={24} color="#fff" />
                <Text style={styles.fabText}>New Visit</Text>
            </TouchableOpacity>

            {/* Legend */}
            <View style={[styles.legend, { backgroundColor: colors.surface }]}>
                <LegendItem color="#3b82f6" label="Visit" />
                <LegendItem color="#10b981" label="Order" />
                <LegendItem color="#f59e0b" label="Attendance" />
            </View>
        </View>
    );
}

const LegendItem = ({ color, label }: { color: string; label: string }) => (
    <View style={styles.legendItem}>
        <View style={[styles.legendDot, { backgroundColor: color }]} />
        <Text style={styles.legendText}>{label}</Text>
    </View>
);

// Dark mode map style
const darkMapStyle = [
    { elementType: 'geometry', stylers: [{ color: '#242f3e' }] },
    { elementType: 'labels.text.stroke', stylers: [{ color: '#242f3e' }] },
    { elementType: 'labels.text.fill', stylers: [{ color: '#746855' }] },
    {
        featureType: 'administrative.locality',
        elementType: 'labels.text.fill',
        stylers: [{ color: '#d59563' }],
    },
    {
        featureType: 'poi',
        elementType: 'labels.text.fill',
        stylers: [{ color: '#d59563' }],
    },
    {
        featureType: 'poi.park',
        elementType: 'geometry',
        stylers: [{ color: '#263c3f' }],
    },
    {
        featureType: 'poi.park',
        elementType: 'labels.text.fill',
        stylers: [{ color: '#6b9a76' }],
    },
    {
        featureType: 'road',
        elementType: 'geometry',
        stylers: [{ color: '#38414e' }],
    },
    {
        featureType: 'road',
        elementType: 'geometry.stroke',
        stylers: [{ color: '#212a37' }],
    },
    {
        featureType: 'road',
        elementType: 'labels.text.fill',
        stylers: [{ color: '#9ca5b3' }],
    },
    {
        featureType: 'road.highway',
        elementType: 'geometry',
        stylers: [{ color: '#746855' }],
    },
    {
        featureType: 'road.highway',
        elementType: 'geometry.stroke',
        stylers: [{ color: '#1f2835' }],
    },
    {
        featureType: 'road.highway',
        elementType: 'labels.text.fill',
        stylers: [{ color: '#f3d19c' }],
    },
    {
        featureType: 'transit',
        elementType: 'geometry',
        stylers: [{ color: '#2f3948' }],
    },
    {
        featureType: 'transit.station',
        elementType: 'labels.text.fill',
        stylers: [{ color: '#d59563' }],
    },
    {
        featureType: 'water',
        elementType: 'geometry',
        stylers: [{ color: '#17263c' }],
    },
    {
        featureType: 'water',
        elementType: 'labels.text.fill',
        stylers: [{ color: '#515c6d' }],
    },
    {
        featureType: 'water',
        elementType: 'labels.text.stroke',
        stylers: [{ color: '#17263c' }],
    },
];

const styles = StyleSheet.create({
    container: {
        height: 300,
        width: '100%',
        borderRadius: 20,
        overflow: 'hidden',
        marginBottom: 20,
    },
    map: {
        ...StyleSheet.absoluteFillObject,
    },
    markerContainer: {
        width: 32,
        height: 32,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 3,
        borderColor: '#fff',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
        elevation: 5,
    },
    markerText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: 'bold',
    },
    fab: {
        position: 'absolute',
        top: 20,
        right: 20,
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 20,
        paddingHorizontal: 20,
        borderRadius: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
        elevation: 8,
        gap: 20,
    },
    fabText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: '700',
    },
    legend: {
        position: 'absolute',
        bottom: 20,
        right: 20,
        flexDirection: 'row',
        gap: 20,
        paddingHorizontal: 20,
        paddingVertical: 20,
        borderRadius: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
        elevation: 3,
    },
    legendItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 20,
    },
    legendDot: {
        width: 10,
        height: 10,
        borderRadius: 20,
    },
    legendText: {
        fontSize: 11,
        fontWeight: '600',
        color: '#fff',
    },
    emptyContainer: {
        height: 200,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
        marginHorizontal: 20,
    },
    emptyText: {
        marginTop: 12,
        fontSize: 14,
        fontWeight: '500',
    },
});
