import * as SQLite from 'expo-sqlite';

export const dbPromise = SQLite.openDatabaseAsync('locations.db');

let initialized = false;
let initPromise: Promise<void> | null = null;

/**
 * Project-wide safety guard to ensure DB is initialized 
 * before any operations occur (crucial for background tasks).
 */
export async function ensureInit() {
    if (initialized) return;
    if (!initPromise) {
        initPromise = initDB();
    }
    return initPromise;
}

export async function initDB() {
    if (initialized) return;

    const db = await dbPromise;

    // 1. Create tables
    await db.execAsync(`
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      startTime INTEGER,
      endTime INTEGER,
      startLat REAL,
      startLng REAL,
      endLat REAL,
      endLng REAL,
      distance REAL DEFAULT 0,
      active INTEGER DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS stops (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sessionId TEXT,
      startTime INTEGER,
      endTime INTEGER,
      latitude REAL,
      longitude REAL,
      placeName TEXT,
      durationMinutes INTEGER,
      FOREIGN KEY(sessionId) REFERENCES sessions(id)
    );

    CREATE TABLE IF NOT EXISTS locations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sessionId TEXT,
      latitude REAL,
      longitude REAL,
      accuracy REAL,
      speed REAL,
      timestamp INTEGER,
      synced INTEGER DEFAULT 0,
      FOREIGN KEY(sessionId) REFERENCES sessions(id)
    );
  `);

    // 2. Migration: Ensure locations table has sessionId column 
    // (for users who had the old schema)
    try {
        await db.execAsync('ALTER TABLE locations ADD COLUMN sessionId TEXT');
    } catch (e) { }

    try {
        await db.execAsync('ALTER TABLE locations ADD COLUMN accuracy REAL');
    } catch (e) { }

    console.log('✅ Database fully initialized');
    initialized = true;
}

export async function insertLocation(lat: number, lng: number, speed: number, sessionId?: string, accuracy?: number) {
    await ensureInit();
    const db = await dbPromise;
    const timestamp = Date.now();
    await db.runAsync(
        'INSERT INTO locations (latitude, longitude, accuracy, speed, timestamp, sessionId, synced) VALUES (?, ?, ?, ?, ?, ?, 0)',
        lat,
        lng,
        accuracy || null,
        speed,
        timestamp,
        sessionId || null
    );
}

export async function startSession(sessionId: string, lat: number, lng: number) {
    await ensureInit();
    const db = await dbPromise;
    const startTime = Date.now();
    await db.runAsync(
        'INSERT INTO sessions (id, startTime, startLat, startLng, active) VALUES (?, ?, ?, ?, 1)',
        sessionId,
        startTime,
        lat,
        lng
    );
}

export async function endSession(sessionId: string, lat: number, lng: number, distance: number) {
    await ensureInit();
    const db = await dbPromise;
    const endTime = Date.now();
    await db.runAsync(
        'UPDATE sessions SET endTime = ?, endLat = ?, endLng = ?, distance = ?, active = 0 WHERE id = ?',
        endTime,
        lat,
        lng,
        distance,
        sessionId
    );
}

export async function insertStop(sessionId: string, startTime: number, endTime: number, lat: number, lng: number, placeName: string) {
    await ensureInit();
    const db = await dbPromise;
    const durationMinutes = Math.floor((endTime - startTime) / 60000);
    await db.runAsync(
        'INSERT INTO stops (sessionId, startTime, endTime, latitude, longitude, placeName, durationMinutes) VALUES (?, ?, ?, ?, ?, ?, ?)',
        sessionId,
        startTime,
        endTime,
        lat,
        lng,
        placeName,
        durationMinutes
    );
}

export async function getActiveSession() {
    await ensureInit();
    const db = await dbPromise;
    return await db.getFirstAsync<{ id: string; startTime: number; startLat: number; startLng: number }>(
        'SELECT * FROM sessions WHERE active = 1 ORDER BY startTime DESC LIMIT 1'
    );
}

export async function getSessionStops(sessionId: string) {
    const db = await dbPromise;
    return await db.getAllAsync<{ id: number; startTime: number; endTime: number; latitude: number; longitude: number; placeName: string; durationMinutes: number }>(
        'SELECT * FROM stops WHERE sessionId = ? ORDER BY startTime ASC',
        sessionId
    );
}

export async function getAllLocations() {
    const db = await dbPromise;
    return await db.getAllAsync<{ id: number; latitude: number; longitude: number; speed: number; timestamp: number; synced: number }>(
        'SELECT * FROM locations ORDER BY timestamp DESC'
    );
}

export async function getUnsyncedLocations() {
    await ensureInit();
    const db = await dbPromise;
    return await db.getAllAsync<{ id: number; latitude: number; longitude: number; speed: number; timestamp: number }>(
        'SELECT * FROM locations WHERE synced = 0 ORDER BY timestamp ASC'
    );
}

export async function markLocationsAsSynced(ids: number[]) {
    const db = await dbPromise;
    if (ids.length === 0) return;
    const placeholders = ids.map(() => '?').join(',');
    await db.runAsync(`UPDATE locations SET synced = 1 WHERE id IN (${placeholders})`, ...ids);
}

export async function clearLocations() {
    const db = await dbPromise;
    await db.runAsync('DELETE FROM locations');
}
