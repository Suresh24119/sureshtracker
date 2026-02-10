import { useQuery } from '@tanstack/react-query';
import api from '../services/api.service';
import { getAllLocations } from '../services/db';
import { segmentLocations, ActivitySegment } from '../utils/geo.utils';
import { ENDPOINTS } from '../constants/api';

export const useTimeline = (date: string) => {
    return useQuery({
        queryKey: ['timeline', date],
        queryFn: async () => {
            try {
                // Try fetching from server first
                const res = await api.get(`${ENDPOINTS.TIMELINE_SEGMENTS}/${date}`);

                if (res.data) {
                    const serverData = Array.isArray(res.data) ? res.data : (res.data.segments || []);
                    const serverStops = res.data.stops || serverData.filter((s: any) => s.type === 'STATIONARY').map((s: any) => ({
                        latitude: s.points?.[0]?.latitude || s.latitude,
                        longitude: s.points?.[0]?.longitude || s.longitude,
                        placeName: s.title,
                        durationMinutes: (s.endTime && s.startTime) ? Math.floor((s.endTime - s.startTime) / 60000) : 0
                    }));
                    return { segments: serverData, stops: serverStops };
                }
            } catch (err) {
                console.log('🌐 Server fetch failed or returned empty, falling back to local DB', err);
            }

            // Fallback to local SQLite data
            const rawPoints = await getAllLocations();
            if (!rawPoints || rawPoints.length === 0) return { segments: [], stops: [] };

            // Filter local points for the current day
            const selectedDate = new Date(date);
            const startOfDay = new Date(selectedDate.setHours(0, 0, 0, 0)).getTime();
            const endOfDay = new Date(selectedDate.setHours(23, 59, 59, 999)).getTime();

            const points = rawPoints
                .filter(p => p.timestamp >= startOfDay && p.timestamp <= endOfDay)
                .map(p => ({
                    latitude: p.latitude,
                    longitude: p.longitude,
                    timestamp: p.timestamp,
                    speed: p.speed,
                    sessionId: (p as any).sessionId
                }));

            const segments = segmentLocations(points);

            // Fetch structured stops if any
            const db = require('../services/db');
            const sessions = await db.dbPromise.then((d: any) => d.getAllAsync('SELECT id FROM sessions WHERE startTime >= ? AND startTime <= ?', startOfDay, endOfDay));
            let stops: any[] = [];
            for (const session of sessions) {
                const sessionStops = await db.getSessionStops(session.id);
                stops = [...stops, ...sessionStops];
            }

            // Sync segment titles with real stop names
            segments.forEach(seg => {
                if (seg.type === 'STATIONARY') {
                    const match = stops.find(s =>
                        Math.abs(s.startTime - seg.startTime) < 30000 || // Within 30s
                        (s.latitude.toFixed(4) === seg.points[0].latitude.toFixed(4) &&
                            s.longitude.toFixed(4) === seg.points[0].longitude.toFixed(4))
                    );
                    if (match) {
                        seg.title = match.placeName;
                        seg.placeName = match.placeName;
                    }
                }
            });

            return { segments, stops };
        },
        staleTime: 60000, // 1 minute
        gcTime: 1000 * 60 * 10, // 10 minutes
    });
};

export default useTimeline;
