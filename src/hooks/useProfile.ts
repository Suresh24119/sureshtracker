import { useState, useMemo, useCallback } from 'react';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { User, Mail, Phone, Briefcase, Calendar } from 'lucide-react-native';
import dayjs from 'dayjs';
import { useAuthStore } from '../store/auth.store';
import { userService } from '../services/user.service';
import { compressImage } from '../utils/image.utils';

export const useProfile = () => {
    const router = useRouter();
    const { user, updateUser, logout } = useAuthStore();
    const [loading, setLoading] = useState(false);

    const handleLogout = useCallback(() => {
        Alert.alert(
            "Logout",
            "Are you sure you want to logout?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Logout", style: "destructive", onPress: async () => {
                        await logout();
                        router.replace('/(auth)/login');
                    }
                }
            ]
        );
    }, [logout, router]);

    const uploadAvatar = useCallback(async (uri: string) => {
        setLoading(true);
        try {
            const compressedUri = await compressImage(uri);
            const updatedUser = await userService.uploadAvatar(compressedUri);
            await updateUser({ avatar: updatedUser.avatar });
            Alert.alert("Success", "Avatar updated successfully!");
        } catch (error) {
            console.error('Avatar upload failed:', error);
            Alert.alert("Error", "Failed to upload avatar. Please try again.");
        } finally {
            setLoading(false);
        }
    }, [updateUser]);

    const pickImage = useCallback(async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert("Permission denied", "We need camera roll permissions to change your avatar.");
            return;
        }

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'] as any,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.5,
        });

        if (!result.canceled) {
            uploadAvatar(result.assets[0].uri);
        }
    }, [uploadAvatar]);

    const takePhoto = useCallback(async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert("Permission denied", "We need camera permissions to take a photo.");
            return;
        }

        const result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.5,
        });

        if (!result.canceled) {
            uploadAvatar(result.assets[0].uri);
        }
    }, [uploadAvatar]);

    const showImageOptions = useCallback(() => {
        Alert.alert(
            "Profile Photo",
            "Change your profile picture",
            [
                { text: "Take Photo", onPress: takePhoto },
                { text: "Choose from Gallery", onPress: pickImage },
                { text: "Cancel", style: "cancel" }
            ]
        );
    }, [takePhoto, pickImage]);

    const infoItems = useMemo(() => [
        { label: 'Full Name', value: user?.name, icon: User },
        { label: 'Email Address', value: user?.email, icon: Mail },
        { label: 'Phone Number', value: user?.phone || 'Not provided', icon: Phone },
        { label: 'Role', value: user?.role || 'Sales Representative', icon: Briefcase },
        { label: 'Joined', value: dayjs(user?.createdAt || new Date()).format('MMMM YYYY'), icon: Calendar },
    ], [user]);

    return {
        user,
        loading,
        handleLogout,
        showImageOptions,
        infoItems
    };
};
