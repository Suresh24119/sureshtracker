import { Linking } from 'react-native';
import { useRouter } from 'expo-router';

export const useForgotPassword = () => {
    const router = useRouter();

    const handleCall = () => {
        Linking.openURL('tel:+919876543210');
    };

    const handleEmail = () => {
        Linking.openURL('mailto:admin@salestruacker.com');
    };

    const handleBack = () => {
        router.back();
    };

    return {
        handleCall,
        handleEmail,
        handleBack
    };
};
