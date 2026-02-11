import { LocationPoint } from './location';

export type SegmentType = 'STATIONARY' | 'TRANSIT';

export interface ActivitySegment {
    id: string;
    type: SegmentType;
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
