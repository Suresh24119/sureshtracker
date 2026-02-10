import React from 'react';
import { StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

// Theme & Context
import { useTheme } from '../src/context/ThemeContext';

// Hooks
import { useProfile } from '../src/hooks/useProfile';

// Components
import {
    ProfileHeader,
    ProfileAvatar,
    ProfileInfoCard,
    LogoutButton,
    VersionFooter,
} from '../src/components/Profile';

/**
 * Profile Screen
 * Displays user profile information, avatar, and logout functionality
 */
export default function ProfileScreen() {
    const { colors, isDark } = useTheme();
    const router = useRouter();

    const {
        user,
        loading,
        handleLogout,
        showImageOptions,
        infoItems
    } = useProfile();

    return (
        <SafeAreaView
            style={[styles.container, { backgroundColor: colors.background }]}
            edges={['top']}
        >
            <ProfileHeader onBack={() => router.back()} colors={colors} />

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <ProfileAvatar
                    user={user}
                    loading={loading}
                    onPress={showImageOptions}
                    colors={colors}
                />

                <ProfileInfoCard
                    infoItems={infoItems}
                    colors={colors}
                    isDark={isDark}
                />

                <LogoutButton onPress={handleLogout} />

                <VersionFooter version="1.2.0" build="42" />
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingBottom: 40,
        paddingTop: 10,
    },
});

