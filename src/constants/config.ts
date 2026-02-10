import Constants from 'expo-constants';
import { Platform } from 'react-native';




const HOST_IP = '192.168.1.188';
const PORT = '3007';

const getBaseUrl = () => {
    // Development fallback
    const devUrl = `http://${HOST_IP}:${PORT}`;

    if (__DEV__) {
        return devUrl;
    }

    // In production, you'd put your real API URL here
    // For now, we'll keep using the devUrl to ensure it works
    return devUrl;
};

export const BASE_URL = getBaseUrl();
export const API_URL = `${BASE_URL}/api/app`;
export const SOCKET_URL = BASE_URL;
export const IMG_URL = BASE_URL;

export const config = {
    BASE_URL,
    API_URL,
    SOCKET_URL,
    isDevelopment: __DEV__
};

export default config;
