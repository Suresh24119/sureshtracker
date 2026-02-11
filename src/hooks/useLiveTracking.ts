
import { useState, useRef, useEffect, useCallback } from 'react';
import * as Location from 'expo-location';
import MapView from 'react-native-maps';
import { RouteCoordinate, TrackingStats, LocationPoint } from '../types/location';
import { saveLocation } from '../api/location';
import { startBackgroundTracking, stopBackgroundTracking } from '../services/location.service';

export const useLiveTracking = () => {
    const mapRef = useRef<MapView>(null);
    const [location, setLocation] = useState<LocationPoint | null>(null);
    const [routeCoords, setRouteCoords] = useState<RouteCoordinate[]>([]);
    const [stats, setStats] = useState<TrackingStats>({ distance: 0, duration: 0, avgSpeed: 0 });
    const [startTime, setStartTime] = useState<number | null>(null);
    const [isTracking, setIsTracking] = useState(false);
    const subscription = useRef<Location.LocationSubscription | null>(null);

    // Haversine distance calculation
    const calcDistance = (p1: RouteCoordinate, p2: RouteCoordinate) => {
        const R = 6371; // Radius of the earth in km
        const dLat = (p2.latitude - p1.latitude) * (Math.PI / 180);
        const dLon = (p2.longitude - p1.longitude) * (Math.PI / 180);
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(p1.latitude * (Math.PI / 180)) *
            Math.cos(p2.latitude * (Math.PI / 180)) *
            Math.sin(dLon / 2) *
            Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c; // Distance in km
    };

    const startTracking = useCallback(async () => {
        // 1. Start Background Service (Handles permissions internally)
        const success = await startBackgroundTracking();
        if (!success) {
            console.warn('Failed to start background tracking');
            // Continue foreground as fallback if permission allowed.
        }

        setIsTracking(true);
        setStartTime(Date.now());
        setRouteCoords([]);
        setStats({ distance: 0, duration: 0, avgSpeed: 0 });

        // 2. Start Foreground Watcher for UI (High Frequency)
        subscription.current = await Location.watchPositionAsync(
            {
                accuracy: Location.Accuracy.High,
                timeInterval: 5000,
                distanceInterval: 5,
            },
            (loc) => {
                const { latitude, longitude, speed, heading, accuracy } = loc.coords;
                const newPoint: LocationPoint = {
                    latitude,
                    longitude,
                    timestamp: loc.timestamp,
                    speed: speed || 0,
                    heading: heading || 0,
                    accuracy: accuracy || 0
                };

                setLocation(newPoint);

                setRouteCoords((prev) => {
                    const updated = [...prev, { latitude, longitude }];
                    if (prev.length > 0) {
                        const last = prev[prev.length - 1];
                        const dist = calcDistance(last, { latitude, longitude });
                        setStats(s => ({
                            ...s,
                            distance: s.distance + dist
                        }));
                    }
                    return updated;
                });

                // Animate map camera
                mapRef.current?.animateToRegion({
                    latitude,
                    longitude,
                    latitudeDelta: 0.005,
                    longitudeDelta: 0.005,
                }, 500);

                // Sync to backend (Active Mode)
                saveLocation(newPoint).catch(err => console.error('Failed to sync location:', err));
            }
        );
    }, []);

    const stopTracking = useCallback(async () => {
        if (subscription.current) {
            subscription.current.remove();
            subscription.current = null;
        }

        // Stop background service
        await stopBackgroundTracking();

        setIsTracking(false);
        setStartTime(null);
    }, []);

    // Update duration timer
    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (isTracking && startTime) {
            interval = setInterval(() => {
                const now = Date.now();
                const durationMinutes = Math.floor((now - startTime) / 1000 / 60);
                setStats(s => ({ ...s, duration: durationMinutes }));
            }, 10000); // Update every 10s
        }
        return () => clearInterval(interval);
    }, [isTracking, startTime]);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (subscription.current) {
                subscription.current.remove();
            }
        };
    }, []);

    return {
        mapRef,
        location,
        routeCoords,
        stats,
        isTracking,
        startTracking,
        stopTracking
    };
};
