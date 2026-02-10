import { useState, useEffect } from 'react';
import * as Location from 'expo-location';
import { emitLocationUpdate } from '../services/socket.service';

export const useLiveLocation = () => {
    const [location, setLocation] = useState<Location.LocationObjectCoords | null>(null);
    const [speed, setSpeed] = useState(0);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    useEffect(() => {
        let subscription: Location.LocationSubscription | null = null;

        (async () => {
            const { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                setErrorMsg('Permission to access location was denied');
                return;
            }

            subscription = await Location.watchPositionAsync(
                {
                    accuracy: Location.Accuracy.BestForNavigation,
                    timeInterval: 3000,
                    distanceInterval: 5,
                },
                (loc) => {
                    setLocation(loc.coords);
                    setSpeed((loc.coords.speed || 0) * 3.6); // km/h

                    // Emit update via socket
                    emitLocationUpdate({
                        latitude: loc.coords.latitude,
                        longitude: loc.coords.longitude,
                        speed: loc.coords.speed,
                        timestamp: loc.timestamp
                    });
                }
            );
        })();

        return () => {
            if (subscription) {
                subscription.remove();
            }
        };
    }, []);

    return { location, speed, errorMsg };
};

export default useLiveLocation;
