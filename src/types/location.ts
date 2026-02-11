export interface LocationPoint {
    latitude: number;
    longitude: number;
    timestamp: number;
    speed: number;
    heading?: number;
    accuracy?: number;
}

export interface AccuracyCircle {
    latitude: number;
    longitude: number;
    accuracy: number;
}

export interface RouteCoordinate {
    latitude: number;
    longitude: number;
}

export interface TrackingStats {
    distance: number;
    duration: number;
    avgSpeed: number;
}
