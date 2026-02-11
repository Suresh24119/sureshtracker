
import api from '../services/api.service';
import { ENDPOINTS } from '../constants/api';
import type { AttendanceSession, MonthlyAttendanceParams } from '../types/attendance';

export const checkIn = async (formData: FormData): Promise<AttendanceSession> => {
    const response = await api.post(ENDPOINTS.CHECK_IN, formData);
    return response.data.data;
};

export const checkOut = async (formData: FormData): Promise<AttendanceSession> => {
    const response = await api.post(ENDPOINTS.CHECK_OUT, formData);
    return response.data.data;
};

export const getMonthlyAttendance = async (params: MonthlyAttendanceParams): Promise<Record<string, string>> => {
    const response = await api.get(ENDPOINTS.ATTENDANCE_MONTHLY, { params });
    return response.data.data;
};

export const getAttendanceHistory = async (limit: number = 50): Promise<AttendanceSession[]> => {
    const response = await api.get(`${ENDPOINTS.ATTENDANCE}?limit=${limit}`);
    return response.data.data;
};

export const getAttendanceByDate = async (date: string): Promise<AttendanceSession[]> => {
    const response = await api.get(`${ENDPOINTS.ATTENDANCE}/by-date/${date}`);
    return response.data.data;
};
