import React, { useRef, useEffect, useState } from 'react';
import { View, StyleSheet, Dimensions, Text, TouchableOpacity } from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_DEFAULT } from 'react-native-maps';
import { Colors } from '../../constants/colors';
import { MapPin, Play, Square, RotateCcw, Home, Briefcase } from 'lucide-react-native';
import { MotiView } from 'moti';
import { useTheme } from '../../context/ThemeContext';

const { width } = Dimensions.get('window');

// Minimal map style: Hide noise, show only the truth
const minimalMapStyle = [
    { featureType: "road", stylers: [{ visibility: "off" }] },
    { featureType: "poi", stylers: [{ visibility: "off" }] },
    { featureType: "transit", stylers: [{ visibility: "off" }] },
    { featureType: "administrative", stylers: [{ visibility: "off" }] },
    { featureType: "landscape", stylers: [{ visibility: "simplified" }, { color: "#242f3e" }] },
    { featureType: "water", elementType: "geometry", stylers: [{ color: "#17263c" }] }
];

export const TimelineMap = ({ segments, stops = [], onPress }: any) => {
    const { colors, isDark } = useTheme();
    const mapRef = useRef<MapView>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [playbackIndex, setPlaybackIndex] = useState(0);

    // Extract all coordinates for the polyline and individual markers for stops
    const allCoordinates: any[] = [];
    segments.forEach((seg: any) => {
        if (seg.points && seg.points.length > 0) {
            seg.points.forEach((p: any) => {
                allCoordinates.push({
                    latitude: p.latitude,
                    longitude: p.longitude
                });
            });
        }
    });

    useEffect(() => {
        if (allCoordinates.length > 0 && mapRef.current) {
            mapRef.current.fitToCoordinates(allCoordinates, {
                edgePadding: { top: 50, right: 50, bottom: 50, left: 50 },
                animated: true,
            });
        }
    }, [allCoordinates.length]);

    // Playback Logic
    useEffect(() => {
        let timer: any;
        if (isPlaying && playbackIndex < allCoordinates.length - 1) {
            timer = setInterval(() => {
                setPlaybackIndex(prev => prev + 1);
            }, 100); // 100ms per point
        } else if (playbackIndex >= allCoordinates.length - 1) {
            setIsPlaying(false);
        }
        return () => clearInterval(timer);
    }, [isPlaying, playbackIndex, allCoordinates.length]);

    const togglePlayback = () => {
        if (playbackIndex >= allCoordinates.length - 1) {
            setPlaybackIndex(0);
        }
        setIsPlaying(!isPlaying);
    };

    const resetPlayback = () => {
        setIsPlaying(false);
        setPlaybackIndex(0);
    };

    return (
        <View style={styles.container}>
            <MapView
                ref={mapRef}
                style={StyleSheet.absoluteFill}
                provider={PROVIDER_DEFAULT}
                customMapStyle={minimalMapStyle}
                onPress={onPress}
                initialRegion={{
                    latitude: 22.3039,
                    longitude: 70.8022,
                    latitudeDelta: 0.1,
                    longitudeDelta: 0.1,
                }}
            >
                {/* Start Point Marker */}
                {allCoordinates.length > 0 && (
                    <Marker
                        coordinate={allCoordinates[0]}
                        title="Start Point"
                        anchor={{ x: 0.5, y: 0.5 }}
                    >
                        <View style={styles.startMarker}>
                            <View style={[styles.markerDot, { backgroundColor: '#22C55E' }]} />
                        </View>
                    </Marker>
                )}

                {/* End Point Marker */}
                {allCoordinates.length > 1 && (
                    <Marker
                        coordinate={allCoordinates[allCoordinates.length - 1]}
                        title="End Point"
                        anchor={{ x: 0.5, y: 0.5 }}
                    >
                        <View style={styles.endMarker}>
                            <View style={[styles.markerDot, { backgroundColor: '#EF4444' }]} />
                        </View>
                    </Marker>
                )}
                {/* Draw Path */}
                {allCoordinates.length > 1 && (
                    <Polyline
                        coordinates={allCoordinates}
                        strokeColor={colors.primary}
                        strokeWidth={4}
                        lineDashPattern={[0]}
                    />
                )}

                {/* Draw Stop Markers */}
                {stops.filter((s: any) => s.latitude && s.longitude).map((stop: any, index: number) => {
                    const getStopIcon = (name: string) => {
                        const n = name.toLowerCase();
                        if (n.includes('home')) return Home;
                        if (n.includes('office') || n.includes('work')) return Briefcase;
                        return MapPin;
                    };
                    const Icon = getStopIcon(stop.placeName || '');

                    return (
                        <Marker
                            key={`stop-${index}`}
                            coordinate={{ latitude: Number(stop.latitude), longitude: Number(stop.longitude) }}
                            title={stop.placeName || 'Unknown Stop'}
                            description={`Stopped for ${stop.durationMinutes} min`}
                        >
                            <View style={styles.markerContainer}>
                                <View style={[styles.marker, { backgroundColor: colors.primary }]}>
                                    <Text style={styles.markerNumber}>{index + 1}</Text>
                                </View>
                                <View style={[styles.markerIconContainer, { backgroundColor: colors.surface, borderColor: colors.primary }]}>
                                    <Icon size={12} color={colors.primary} />
                                </View>
                                <View style={[styles.triangle, { borderTopColor: colors.primary }]} />
                            </View>
                        </Marker>
                    );
                })}

                {/* Playback Marker */}
                {allCoordinates.length > 0 && (
                    <Marker
                        coordinate={allCoordinates[playbackIndex]}
                        anchor={{ x: 0.5, y: 0.5 }}
                        zIndex={999}
                    >
                        <MotiView
                            from={{ scale: 1, opacity: 0.8 }}
                            animate={{ scale: 1.2, opacity: 1 }}
                            transition={{ loop: true, type: 'timing', duration: 1000 }}
                            style={[styles.playbackMarker, { backgroundColor: colors.primary, borderColor: colors.background }]}
                        />
                    </Marker>
                )}
            </MapView>

            {/* Playback Controls Overlay */}
            {allCoordinates.length > 0 && (
                <View style={[styles.controlsOverlay, { backgroundColor: colors.surface + 'CC', borderColor: colors.border }]}>
                    <TouchableOpacity onPress={togglePlayback} style={styles.controlBtn}>
                        {isPlaying ? (
                            <Square {...{ size: 20, color: colors.text, fill: colors.text } as any} />
                        ) : (
                            <Play {...{ size: 20, color: colors.primary, fill: colors.primary } as any} />
                        )}
                    </TouchableOpacity>
                    <View style={styles.progressContainer}>
                        <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
                            <View
                                style={[
                                    styles.progressFill,
                                    {
                                        backgroundColor: colors.primary,
                                        width: `${(playbackIndex / (allCoordinates.length - 1)) * 100}%`
                                    }
                                ]}
                            />
                        </View>
                    </View>
                    <TouchableOpacity onPress={resetPlayback} style={styles.controlBtn}>
                        <RotateCcw {...{ size: 20, color: colors.textMuted } as any} />
                    </TouchableOpacity>
                </View>
            )}

            {/* Optional Overlay for Controls if needed */}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        overflow: 'hidden',
    },
    markerContainer: {
        alignItems: 'center',
    },
    marker: {
        width: 32,
        height: 32,
        borderRadius: 20,
        backgroundColor: Colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#fff',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    },
    visitMarker: {
        backgroundColor: Colors.primary,
    },
    transitMarker: {
        backgroundColor: Colors.textMuted,
        width: 24,
        height: 24,
    },
    markerText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 12,
    },
    triangle: {
        width: 0,
        height: 0,
        backgroundColor: 'transparent',
        borderStyle: 'solid',
        borderLeftWidth: 6,
        borderRightWidth: 6,
        borderBottomWidth: 0,
        borderTopWidth: 8,
        borderLeftColor: 'transparent',
        borderRightColor: 'transparent',
        borderTopColor: Colors.primary, // Matches marker color
        marginTop: -1,
    },
    markerNumber: {
        color: '#fff',
        fontSize: 10,
        fontWeight: '900',
    },
    markerIconContainer: {
        position: 'absolute',
        top: -8,
        right: -8,
        width: 20,
        height: 20,
        borderRadius: 20,
        borderWidth: 1.5,
        justifyContent: 'center',
        alignItems: 'center',
    },
    playbackMarker: {
        width: 14,
        height: 14,
        borderRadius: 20,
        borderWidth: 2,
    },
    controlsOverlay: {
        position: 'absolute',
        bottom: 20,
        left: 20,
        right: 20,
        height: 50,
        borderRadius: 20,
        borderWidth: 1,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        gap: 20,
    },
    controlBtn: {
        width: 36,
        height: 36,
        borderRadius: 20,
        alignItems: 'center',
        justifyContent: 'center',
    },
    progressContainer: {
        flex: 1,
        height: 4,
        justifyContent: 'center',
    },
    progressBar: {
        height: 4,
        borderRadius: 20,
        width: '100%',
        overflow: 'hidden',
    },
    progressFill: {
        height: '100%',
    },
    startMarker: {
        width: 24,
        height: 24,
        borderRadius: 20,
        backgroundColor: 'rgba(34, 197, 94, 0.2)',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#22C55E',
    },
    endMarker: {
        width: 24,
        height: 24,
        borderRadius: 20,
        backgroundColor: 'rgba(239, 68, 68, 0.2)',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#EF4444',
    },
    markerDot: {
        width: 10,
        height: 10,
        borderRadius: 20,
        borderWidth: 1.5,
        borderColor: '#fff',
    }
});
