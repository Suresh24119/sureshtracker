import React from 'react';
import { View } from 'react-native';

interface RoutePolylineProps {
    coordinates: number[][]; // [lng, lat][]
    color?: string;
    width?: number;
}

// Web fallback - react-native-maps doesn't support web
export const RoutePolyline = ({ coordinates, color, width }: RoutePolylineProps) => {
    // Return null on web since we can't render the polyline
    return null;
};

export default RoutePolyline;
