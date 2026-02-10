import React from 'react';
import { Polyline } from 'react-native-maps';
import { Colors } from '../../constants/colors';

interface RoutePolylineProps {
    coordinates: number[][]; // [lng, lat][]
    color?: string;
    width?: number;
}

export const RoutePolyline = ({ coordinates, color = Colors.primary, width = 5 }: RoutePolylineProps) => {
    if (coordinates.length < 2) return null;

    // Convert [lng, lat] to {latitude, longitude} format for react-native-maps
    const formattedCoordinates = coordinates.map(coord => ({
        latitude: coord[1],
        longitude: coord[0]
    }));

    return (
        <Polyline
            coordinates={formattedCoordinates}
            strokeColor={color}
            strokeWidth={width}
            lineCap="round"
            lineJoin="round"
        />
    );
};

export default RoutePolyline;
