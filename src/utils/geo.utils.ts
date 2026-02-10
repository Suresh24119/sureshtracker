import haversine from 'haversine-distance';

export interface LocationPoint {
    latitude: number;
    longitude: number;
    timestamp: number;
    speed: number;
}

export interface ActivitySegment {
    id: string;
    type: 'STATIONARY' | 'TRANSIT';
    startTime: number;
    endTime: number;
    points: LocationPoint[];
    distance?: number;
    avgSpeed?: number;
    address?: string;
    title: string;
    duration: string;
    placeName?: string;
}

export function segmentLocations(points: LocationPoint[]): ActivitySegment[] {
    if (points.length < 2) return [];

    const segments: ActivitySegment[] = [];
    let current: Partial<ActivitySegment> = {
        type: 'STATIONARY',
        startTime: points[0].timestamp,
        points: [points[0]],
    };

    for (let i = 1; i < points.length; i++) {
        const prev = points[i - 1];
        const curr = points[i];

        const distance = haversine(
            { lat: prev.latitude, lon: prev.longitude },
            { lat: curr.latitude, lon: curr.longitude }
        ); // meters
        const speed = (curr.speed || 0) * 3.6; // km/h

        // Simple rule: if we moved more than 50m or speed > 2km/h, we might be in transit
        const isMoving = speed > 2 || distance > 50;

        if (isMoving && current.type === 'STATIONARY') {
            finalizeStationary(current as ActivitySegment, segments);
            current = {
                id: Math.random().toString(36).substr(2, 9),
                type: 'TRANSIT',
                startTime: curr.timestamp,
                points: [curr],
            };
        } else if (!isMoving && current.type === 'TRANSIT') {
            finalizeTransit(current as ActivitySegment, segments);
            current = {
                id: Math.random().toString(36).substr(2, 9),
                type: 'STATIONARY',
                startTime: curr.timestamp,
                points: [curr],
            };
        } else {
            current.points?.push(curr);
        }
    }

    finalizeSegment(current as ActivitySegment, segments);
    return segments;
}

function finalizeStationary(segment: ActivitySegment, segments: ActivitySegment[]) {
    const lastPoint = segment.points[segment.points.length - 1];
    const durationMs = lastPoint.timestamp - segment.startTime;

    // Only count as stationary if duration >= 3 minutes
    if (durationMs >= 3 * 60 * 1000) {
        segment.endTime = lastPoint.timestamp;
        segment.id = Math.random().toString(36).substr(2, 9);
        segment.duration = formatDuration(durationMs);
        segment.title = segment.placeName || 'Stationary Place';
        segments.push(segment);
    }
}

function finalizeTransit(segment: ActivitySegment, segments: ActivitySegment[]) {
    const distance = calculateDistance(segment.points);
    const lastPoint = segment.points[segment.points.length - 1];
    const durationMs = lastPoint.timestamp - segment.startTime;

    // Only count as transit if distance > 100 meters
    if (distance > 100) {
        segment.distance = distance;
        segment.endTime = lastPoint.timestamp;
        segment.id = Math.random().toString(36).substr(2, 9);
        segment.duration = formatDuration(durationMs);
        segment.title = 'Movement Segment';
        segments.push(segment);
    }
}

function finalizeSegment(segment: ActivitySegment, segments: ActivitySegment[]) {
    if (!segment.points || segment.points.length === 0) return;
    const lastPoint = segment.points[segment.points.length - 1];
    segment.endTime = lastPoint.timestamp;
    segment.id = Math.random().toString(36).substr(2, 9);
    segment.duration = formatDuration(segment.endTime - segment.startTime);
    if (segment.type === 'TRANSIT') {
        segment.distance = calculateDistance(segment.points);
        segment.title = 'Movement Segment';
    } else {
        segment.title = 'Stationary Place';
    }
    segments.push(segment as ActivitySegment);
}

function calculateDistance(points: LocationPoint[]): number {
    let total = 0;
    for (let i = 1; i < points.length; i++) {
        total += haversine(
            { lat: points[i - 1].latitude, lon: points[i - 1].longitude },
            { lat: points[i].latitude, lon: points[i].longitude }
        );
    }
    return total;
}

function formatDuration(ms: number): string {
    const mins = Math.floor(ms / 60000);
    const hours = Math.floor(mins / 60);
    if (hours > 0) {
        return `${hours}h ${mins % 60}m`;
    }
    return `${mins}m`;
}
