import { dbPromise } from './db';

export const seedJan21Data = async () => {
    try {
        const db = await dbPromise;

        // Jan 21, 2026
        const dateStr = '2026-01-21';
        const startTime = new Date(`${dateStr}T09:00:00Z`).getTime();
        const sessionId = `sess_jan21_final`;

        // 0. Check if already seeded
        const existing = await db.getFirstAsync('SELECT id FROM sessions WHERE id = ?', [sessionId]);
        if (existing) {
            console.log('ℹ️ January 21st Journey Data already synchronized');
            return;
        }

        // 1. Clean old mock data for this session if it exists
        await db.runAsync('DELETE FROM locations WHERE sessionId = ?', [sessionId]);
        await db.runAsync('DELETE FROM stops WHERE sessionId = ?', [sessionId]);
        await db.runAsync('DELETE FROM sessions WHERE id = ?', [sessionId]);

        // 2. Insert Session
        await db.runAsync(
            'INSERT INTO sessions (id, startTime, startLat, startLng, active) VALUES (?, ?, ?, ?, ?)',
            [sessionId, startTime, 22.2727591, 70.779957, 0]
        );

        // 3. Exact Route Points from Specification
        const routePoints = [
            { latitude: 22.2727591, longitude: 70.779957 },
            { latitude: 22.2728310, longitude: 70.780120 },
            { latitude: 22.2731022, longitude: 70.780480 },
            { latitude: 22.2739800, longitude: 70.781210 },
        ];

        for (let i = 0; i < routePoints.length; i++) {
            const p = routePoints[i];
            await db.runAsync(
                'INSERT INTO locations (latitude, longitude, speed, sessionId, timestamp) VALUES (?, ?, ?, ?, ?)',
                [p.latitude, p.longitude, i === routePoints.length - 1 ? 0 : 25, sessionId, startTime + (i * 60000)]
            );
        }

        // 4. Exact Stops from Specification
        await db.runAsync(
            'INSERT INTO stops (sessionId, startTime, endTime, latitude, longitude, placeName, durationMinutes) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [sessionId, startTime, startTime + (13 * 60000), 22.2727591, 70.779957, 'Shiv Township, Rajkot', 13]
        );

        await db.runAsync(
            'INSERT INTO stops (sessionId, startTime, endTime, latitude, longitude, placeName, durationMinutes) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [sessionId, startTime + (20 * 60000), startTime + (25 * 60000), 22.2731022, 70.780480, 'Shree Ram Chowk', 5]
        );

        console.log('✅ January 21st Journey Data Synchronized with Specifications');
    } catch (err) {
        console.warn('⚠️ Seeding failed:', err);
    }
};
