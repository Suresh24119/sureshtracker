import { useMemo } from 'react';
import { User, Mail, Phone, MapPin, Briefcase, Calendar } from 'lucide-react-native';
import dayjs from 'dayjs';
import { useAuthStore } from '../store/auth.store';

export const useUserInfo = () => {
    const { user } = useAuthStore();

    const infoItems = useMemo(() => [
        { label: 'Full Name', value: user?.name, icon: User },
        { label: 'Email Address', value: user?.email, icon: Mail },
        { label: 'Phone Number', value: user?.phone || '+91 98765 43210', icon: Phone },
        { label: 'Role', value: user?.role || 'Sales Representative', icon: Briefcase },
        { label: 'Location', value: 'Bangalore, India', icon: MapPin },
        { label: 'Joined', value: dayjs(user?.createdAt || new Date()).format('MMMM YYYY'), icon: Calendar },
    ], [user]);

    return {
        user,
        infoItems
    };
};
