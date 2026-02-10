export interface LocationPoint {
    latitude: number;
    longitude: number;
    timestamp: number;
    speed: number;
}

export interface AccuracyCircle {
    latitude: number;
    longitude: number;
    accuracy: number;
}
