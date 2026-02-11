
import { useState, useEffect, useRef, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import MapView from 'react-native-maps';
import { getLocationHistory } from '../api/location';
import { LocationPoint } from '../types/location';
import dayjs from 'dayjs';

export const useRouteReplay = (initialDate: string = dayjs().format('YYYY-MM-DD')) => {
    const mapRef = useRef<MapView>(null);
    const [selectedDate, setSelectedDate] = useState(initialDate);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [speed, setSpeed] = useState(1); // multiplier 1x, 2x, 4x

    // Fetch route history
    const { data: route = [], isLoading, error, refetch } = useQuery({
        queryKey: ['locationHistory', selectedDate],
        queryFn: () => getLocationHistory(selectedDate),
        enabled: !!selectedDate,
    });

    // Reset playback when date changes or data loads
    useEffect(() => {
        setCurrentIndex(0);
        setIsPlaying(false);
        if (route.length > 0 && mapRef.current) {
            mapRef.current.fitToCoordinates(route, {
                edgePadding: { top: 50, right: 20, bottom: 50, left: 20 },
                animated: true,
            });
        }
    }, [route, selectedDate]);

    // Playback loop
    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (isPlaying && route.length > 0) {
            const delay = 1000 / speed; // Adjust interval based on speed
            interval = setInterval(() => {
                setCurrentIndex((prev) => {
                    if (prev >= route.length - 1) {
                        setIsPlaying(false);
                        clearInterval(interval);
                        return prev;
                    }
                    return prev + 1;
                });
            }, delay);
        }
        return () => clearInterval(interval);
    }, [isPlaying, route.length, speed]); // Removed currentIndex to prevent re-creation of interval

    // Controls
    const toggleUnknown = useCallback(() => setIsPlaying(p => !p), []);
    const play = useCallback(() => setIsPlaying(true), []);
    const pause = useCallback(() => setIsPlaying(false), []);
    const reset = useCallback(() => {
        setIsPlaying(false);
        setCurrentIndex(0);
    }, []);

    const setDate = useCallback((date: string) => {
        setSelectedDate(dayjs(date).format('YYYY-MM-DD'));
    }, []);

    const currentPosition = route[currentIndex] || null;
    const progress = route.length > 0 ? currentIndex / (route.length - 1) : 0;

    return {
        mapRef,
        route,
        isLoading,
        error,
        isPlaying,
        currentIndex,
        currentPosition,
        speed,
        setSpeed,
        play,
        pause,
        reset,
        selectedDate,
        setDate,
        progress,
        refetch
    };
};
