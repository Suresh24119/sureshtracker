
import api from '../services/api.service';
import { ENDPOINTS } from '../constants/api';

export const getTimelineSegments = async (date: string) => {
    const response = await api.get(`${ENDPOINTS.TIMELINE_SEGMENTS}/${date}`);
    return response.data;
};
