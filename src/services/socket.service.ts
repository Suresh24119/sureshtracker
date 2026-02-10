import { io } from 'socket.io-client';

import { SOCKET_URL } from '../constants/config';
import { authStore } from '../store/auth.store';

let socket: any | null = null;
let heartbeatInterval: NodeJS.Timeout | null = null;

const HEARTBEAT_INTERVAL = 25000; // 25 seconds (server expects ping every 60 sec)

export const connectSocket = () => {
    if (socket) return socket;

    socket = io(SOCKET_URL, {
        transports: ['websocket'],
        reconnection: true,
        reconnectionAttempts: 5,
        autoConnect: true,
    });

    socket.on('connect', () => {
        console.log('🟢 Socket connected');
        startHeartbeat();
    });

    socket.on('disconnect', () => {
        console.log('🔴 Socket disconnected');
        stopHeartbeat();
    });

    return socket;
};

/**
 * ❤️ Heartbeat - Keep connection alive and maintain ONLINE status
 * Sends PING every 25 seconds regardless of location updates
 */
const startHeartbeat = () => {
    if (heartbeatInterval) {
        clearInterval(heartbeatInterval);
    }

    heartbeatInterval = setInterval(() => {
        if (socket && socket.connected) {
            const auth = authStore.getAuth();
            const user = auth.user as any;
            const userId = user?.id || user?._id;

            if (userId) {
                try {
                    socket.emit('heartbeat:ping', {
                        type: 'PING',
                        userId,
                        timestamp: Date.now()
                    });
                    console.log('💓 Heartbeat sent (keeping ONLINE status)');
                } catch (e) {
                    console.warn('⚠️ [Socket] Ping failed:', e);
                }
            }
        }
    }, HEARTBEAT_INTERVAL);
};

const stopHeartbeat = () => {
    if (heartbeatInterval) {
        clearInterval(heartbeatInterval);
        heartbeatInterval = null;
    }
};

export const disconnectSocket = () => {
    if (!socket) return;

    socket.removeAllListeners();
    socket.disconnect();
    socket = null;

    // console.log('🔴 Socket instance destroyed');
};

export const getSocket = () => socket;

export const joinRoom = (userId: string) => {
    if (socket && socket.connected) {
        try {
            socket.emit('location:joinRoom', userId);
            console.log(`Requested to join room for user: ${userId}`);
        } catch (e) {
            console.error('⚠️ [Socket] JoinRoom failed:', e);
        }
    }
};

export const adminJoinGlobalRoom = () => {
    if (socket && socket.connected) {
        try {
            socket.emit('admin:join');
            console.log('Admin joined global room');
        } catch (e) {
            console.error('⚠️ [Socket] AdminJoin failed:', e);
        }
    }
};

export const adminWatchUser = (userId: string) => {
    if (socket && socket.connected) {
        try {
            socket.emit('admin:watchUser', userId);
            console.log(`Admin requested to watch user: ${userId}`);
        } catch (e) {
            console.error('⚠️ [Socket] AdminWatch failed:', e);
        }
    }
};

export const emitLocationUpdate = (locationData: any) => {
    if (socket && socket.connected) {
        const auth = authStore.getAuth();
        const user = auth.user as any;
        const userId = user?.id || user?._id;

        if (!userId) {
            console.warn('⚠️ Cannot emit location update: user not authenticated');
            return;
        }

        const data = {
            ...locationData,
            userId,
            status: locationData.status || (locationData.speed > 0.5 ? 'MOVING' : 'STOPPED'),
        };

        try {
            socket.emit('location:update', data);
            socket.emit('user:location', data); // New requested event
        } catch (e) {
            // console.warn('⚠️ [Socket] Location update emit failed');
        }
    }
};

export default socket;
