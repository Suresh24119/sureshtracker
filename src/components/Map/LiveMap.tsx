import React, { useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import MapView, { Marker, Circle, PROVIDER_DEFAULT } from 'react-native-maps';
import { Colors } from '../../constants/colors';

interface LiveMapProps {
    location: {
        latitude: number;
        longitude: number;
        accuracy?: number | null;
    } | null;
    zoomLevel: number;
    centerCoordinate: [number, number];
    isDark?: boolean;
}

export const LiveMap = ({ location, zoomLevel, centerCoordinate, isDark }: LiveMapProps) => {
    const mapRef = useRef<MapView>(null);

    // Convert zoomLevel (Mapbox style) to latitudeDelta for react-native-maps
    // Approximate conversion: latitudeDelta = 360 / (2^zoomLevel)
    const latitudeDelta = 360 / Math.pow(2, zoomLevel);
    const longitudeDelta = latitudeDelta;

    const region = {
        latitude: centerCoordinate[1],
        longitude: centerCoordinate[0],
        latitudeDelta,
        longitudeDelta,
    };

    React.useEffect(() => {
        if (mapRef.current) {
            mapRef.current.animateToRegion(region, 500);
        }
    }, [centerCoordinate[0], centerCoordinate[1], zoomLevel]);

    return (
        <MapView
            ref={mapRef}
            style={StyleSheet.absoluteFillObject}
            provider={PROVIDER_DEFAULT}
            initialRegion={region}
            customMapStyle={isDark ? darkMapStyle : []}
            showsUserLocation={false}
            showsMyLocationButton={false}
            showsCompass={false}
            toolbarEnabled={false}
        >
            {location && (
                <>
                    {/* Accuracy Circle */}
                    <Circle
                        center={{
                            latitude: location.latitude,
                            longitude: location.longitude
                        }}
                        radius={location.accuracy || 20}
                        fillColor="rgba(0, 122, 255, 0.15)"
                        strokeColor={Colors.primary}
                        strokeWidth={1}
                        zIndex={1}
                    />

                    {/* User Location Marker */}
                    <Marker
                        coordinate={{
                            latitude: location.latitude,
                            longitude: location.longitude
                        }}
                        anchor={{ x: 0.5, y: 0.5 }}
                        zIndex={2}
                    >
                        <View style={styles.markerContainer}>
                            <View style={styles.markerOuter}>
                                <View style={styles.markerInner} />
                            </View>
                        </View>
                    </Marker>
                </>
            )}
        </MapView>
    );
};

// Dark map style for react-native-maps
const darkMapStyle = [
    {
        "elementType": "geometry",
        "stylers": [{ "color": "#242f3e" }]
    },
    {
        "elementType": "labels.text.fill",
        "stylers": [{ "color": "#746855" }]
    },
    {
        "elementType": "labels.text.stroke",
        "stylers": [{ "color": "#242f3e" }]
    },
    {
        "featureType": "administrative.locality",
        "elementType": "labels.text.fill",
        "stylers": [{ "color": "#d59563" }]
    },
    {
        "featureType": "poi",
        "elementType": "labels.text.fill",
        "stylers": [{ "color": "#d59563" }]
    },
    {
        "featureType": "poi.park",
        "elementType": "geometry",
        "stylers": [{ "color": "#263c3f" }]
    },
    {
        "featureType": "poi.park",
        "elementType": "labels.text.fill",
        "stylers": [{ "color": "#6b9a76" }]
    },
    {
        "featureType": "road",
        "elementType": "geometry",
        "stylers": [{ "color": "#38414e" }]
    },
    {
        "featureType": "road",
        "elementType": "geometry.stroke",
        "stylers": [{ "color": "#212a37" }]
    },
    {
        "featureType": "road",
        "elementType": "labels.text.fill",
        "stylers": [{ "color": "#9ca5b3" }]
    },
    {
        "featureType": "road.highway",
        "elementType": "geometry",
        "stylers": [{ "color": "#746855" }]
    },
    {
        "featureType": "road.highway",
        "elementType": "geometry.stroke",
        "stylers": [{ "color": "#1f2835" }]
    },
    {
        "featureType": "road.highway",
        "elementType": "labels.text.fill",
        "stylers": [{ "color": "#f3d19c" }]
    },
    {
        "featureType": "transit",
        "elementType": "geometry",
        "stylers": [{ "color": "#2f3948" }]
    },
    {
        "featureType": "transit.station",
        "elementType": "labels.text.fill",
        "stylers": [{ "color": "#d59563" }]
    },
    {
        "featureType": "water",
        "elementType": "geometry",
        "stylers": [{ "color": "#17263c" }]
    },
    {
        "featureType": "water",
        "elementType": "labels.text.fill",
        "stylers": [{ "color": "#515c6d" }]
    },
    {
        "featureType": "water",
        "elementType": "labels.text.stroke",
        "stylers": [{ "color": "#17263c" }]
    }
];

const styles = StyleSheet.create({
    markerContainer: {
        width: 30,
        height: 30,
        alignItems: 'center',
        justifyContent: 'center',
    },
    markerOuter: {
        width: 24,
        height: 24,
        borderRadius: 20,
        backgroundColor: 'rgba(0, 122, 255, 0.2)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    markerInner: {
        width: 10,
        height: 10,
        borderRadius: 20,
        backgroundColor: Colors.primary,
        borderWidth: 2,
        borderColor: '#fff',
    },
});

export default LiveMap;
