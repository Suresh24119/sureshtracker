import { useState, useEffect } from 'react';
import { AppState, AppStateStatus, Linking } from 'react-native';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';

export const usePermissions = () => {
    const router = useRouter();
    const [locStatus, setLocStatus] = useState<string | null>(null);
    const [camStatus, setCamStatus] = useState<string | null>(null);
    const [galleryStatus, setGalleryStatus] = useState<string | null>(null);

    const checkAllStatuses = async () => {
        const { status: fg } = await Location.getForegroundPermissionsAsync();
        const { status: bg } = await Location.getBackgroundPermissionsAsync();
        setLocStatus(fg === 'granted' && bg === 'granted' ? 'granted' : 'denied');

        const { status: cam } = await ImagePicker.getCameraPermissionsAsync();
        setCamStatus(cam);

        const { status: gall } = await ImagePicker.getMediaLibraryPermissionsAsync();
        setGalleryStatus(gall);
    };

    useEffect(() => {
        checkAllStatuses();

        const subscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
            if (nextAppState === 'active') {
                checkAllStatuses();
            }
        });

        return () => subscription.remove();
    }, []);

    const handleLocationRequest = async () => {
        const { status: fgStatus, canAskAgain: canAskFg } = await Location.requestForegroundPermissionsAsync();
        if (fgStatus !== 'granted') {
            if (!canAskFg) Linking.openSettings();
            checkAllStatuses();
            return;
        }

        const { status: bgStatus, canAskAgain: canAskBg } = await Location.requestBackgroundPermissionsAsync();
        if (bgStatus !== 'granted') {
            if (!canAskBg) Linking.openSettings();
        }
        checkAllStatuses();
    };

    const handleCameraRequest = async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted' && status !== 'undetermined') {
            Linking.openSettings();
        }
        checkAllStatuses();
    };

    const handleLibraryRequest = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted' && status !== 'undetermined') {
            Linking.openSettings();
        }
        checkAllStatuses();
    };

    const handleContinue = async () => {
        const { status: fg } = await Location.getForegroundPermissionsAsync();
        const { status: bg } = await Location.getBackgroundPermissionsAsync();

        if (fg !== 'granted' || bg !== 'granted') {
            await handleLocationRequest();
            return;
        }

        const { status: cam } = await ImagePicker.getCameraPermissionsAsync();
        if (cam !== 'granted') {
            await handleCameraRequest();
            return;
        }

        const { status: gall } = await ImagePicker.getMediaLibraryPermissionsAsync();
        if (gall !== 'granted') {
            await handleLibraryRequest();
            return;
        }

        router.replace('/(tabs)/home');
    };

    return {
        locStatus,
        camStatus,
        galleryStatus,
        handleLocationRequest,
        handleCameraRequest,
        handleLibraryRequest,
        handleContinue
    };
};
