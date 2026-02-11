
export interface AttendanceSession {
    _id: string;
    startTime: string;
    endTime: string | null;
    date: string;
    time?: string;
    status: 'active' | 'completed';
    startSelfie?: string;
    endSelfie?: string;
    startLocation?: {
        latitude: number;
        longitude: number;
        address?: string;
    };
    endLocation?: {
        latitude: number;
        longitude: number;
        address?: string;
    };
    totalDuration?: number;
    totalDistance?: number;
}

export interface AttendanceHistoryParams {
    limit?: number;
}

export interface MonthlyAttendanceParams {
    month: number;
    year: number;
}

export interface CheckInInput {
    formData: FormData;
}

export interface CheckOutInput {
    formData: FormData;
}
