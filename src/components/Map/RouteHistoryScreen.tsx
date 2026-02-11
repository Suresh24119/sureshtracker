
import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, Platform } from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useRouteReplay } from '../../hooks/useRouteReplay';
import { Colors } from '../../constants/colors';
import { Play, Pause, RotateCcw, Calendar, ChevronRight } from 'lucide-react-native';
import dayjs from 'dayjs';

const { width } = Dimensions.get('window');

export const RouteHistoryScreen = () => {
    const {
        mapRef,
        route,
        isLoading,
        isPlaying,
        currentPosition,
        speed,
        setSpeed,
        play,
        pause,
        reset,
        selectedDate,
        setDate
    } = useRouteReplay();

    const [showDatePicker, setShowDatePicker] = useState(false);

    const handleDateChange = (event: any, date?: Date) => {
        setShowDatePicker(Platform.OS === 'ios');
        if (date) {
            setDate(date.toISOString());
            reset();
        }
    };

    const toggleSpeed = () => {
        setSpeed(prev => (prev >= 4 ? 1 : prev * 2));
    };

    return (
        <View style={styles.container}>
            {/* Header / Date Picker */}
            <View style={styles.header}>
                <TouchableOpacity style={styles.dateSelector} onPress={() => setShowDatePicker(true)}>
                    <Calendar size={20} color={Colors.primary} />
                    <Text style={styles.dateText}>
                        {dayjs(selectedDate).format('DD MMM YYYY')}
                    </Text>
                    <ChevronRight size={16} color={Colors.textMuted} />
                </TouchableOpacity>
            </View>

            {showDatePicker && (
                <DateTimePicker
                    value={new Date(selectedDate)}
                    mode="date"
                    display="default"
                    onChange={handleDateChange}
                    maximumDate={new Date()}
                />
            )}

            <MapView
                ref={mapRef}
                style={styles.map}
                provider={PROVIDER_GOOGLE}
                initialRegion={{
                    latitude: 28.6139,
                    longitude: 77.2090, // Default to New Delhi or user default
                    latitudeDelta: 0.05,
                    longitudeDelta: 0.05,
                }}
            >
                {/* Full Route Path */}
                {route.length > 0 && (
                    <Polyline
                        coordinates={route}
                        strokeWidth={4}
                        strokeColor={Colors.primary}
                    />
                )}

                {/* Start Marker */}
                {route.length > 0 && (
                    <Marker
                        coordinate={route[0]}
                        title="Start"
                        pinColor="green"
                    />
                )}

                {/* End Marker */}
                {route.length > 0 && (
                    <Marker
                        coordinate={route[route.length - 1]}
                        title="End"
                        pinColor="red"
                    />
                )}

                {currentPosition && (
                    <Marker
                        coordinate={currentPosition}
                        title="Current Position"
                        anchor={{ x: 0.5, y: 0.5 }}
                    >
                        {/* Custom Marker View if image fails or for better styling */}
                        <View style={styles.markerDot}>
                            <View style={styles.markerCore} />
                        </View>
                    </Marker>
                )}
            </MapView>

            {/* Playback Controls */}
            {route.length > 0 ? (
                <View style={styles.controlsPanel}>
                    {/* Progress Bar could go here */}

                    <View style={styles.controlsRow}>
                        <TouchableOpacity style={styles.controlBtn} onPress={reset}>
                            <RotateCcw size={20} color={Colors.text} />
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.playBtn, { backgroundColor: isPlaying ? Colors.accent : Colors.primary }]}
                            onPress={isPlaying ? pause : play}
                        >
                            {isPlaying ? (
                                <Pause size={28} color="#fff" fill="#fff" />
                            ) : (
                                <Play size={28} color="#fff" fill="#fff" />
                            )}
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.speedBtn} onPress={toggleSpeed}>
                            <Text style={styles.speedText}>{speed}x</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            ) : (
                <View style={styles.emptyState}>
                    <Text style={styles.emptyText}>No route history for this date.</Text>
                </View>
            )}

            {isLoading && (
                <View style={styles.loadingOverlay}>
                    <Text style={styles.loadingText}>Loading Route...</Text>
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    header: {
        position: 'absolute',
        top: 50, // Adjust for StartusBar
        left: 20,
        right: 20,
        zIndex: 10,
        alignItems: 'center',
    },
    dateSelector: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        paddingVertical: 10,
        paddingHorizontal: 20,
        borderRadius: 25,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    dateText: {
        fontSize: 16,
        fontWeight: '600',
        color: Colors.text,
        marginHorizontal: 10,
    },
    map: {
        flex: 1,
    },
    controlsPanel: {
        position: 'absolute',
        bottom: 40,
        left: 20,
        right: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        borderRadius: 20,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
        elevation: 5,
    },
    controlsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
    },
    controlBtn: {
        padding: 10,
    },
    playBtn: {
        width: 64,
        height: 64,
        borderRadius: 32,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 6,
    },
    speedBtn: {
        width: 40,
        alignItems: 'center',
    },
    speedText: {
        fontSize: 16,
        fontWeight: '700',
        color: Colors.text,
    },
    markerDot: {
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: 'rgba(0, 122, 255, 0.3)',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#fff',
    },
    markerCore: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: Colors.primary,
    },
    emptyState: {
        position: 'absolute',
        bottom: 120,
        left: 0,
        right: 0,
        alignItems: 'center',
    },
    emptyText: {
        backgroundColor: 'rgba(0,0,0,0.6)',
        color: '#fff',
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 20,
        overflow: 'hidden',
    },
    loadingOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(255,255,255,0.7)',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 5,
    },
    loadingText: {
        marginTop: 10,
        fontSize: 16,
        fontWeight: '600',
        color: Colors.primary,
    },
});
