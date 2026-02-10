import React from 'react';
import { StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Theme & Context
import { useTheme } from '../src/context/ThemeContext';

// Hooks
import { useUserInfo } from '../src/hooks/useUserInfo';

// Components
import {
    UserInfoHeader,
    UserProfileSection,
    UserInfoCard,
    RequestUpdateButton,
} from '../src/components/UserInfo';

/**
 * User Information Screen
 * Displays user profile details and personal information
 */
export default function UserInfoScreen() {
    const { colors } = useTheme();
    const { user, infoItems } = useUserInfo();

    return (
        <SafeAreaView
            style={[styles.container, { backgroundColor: colors.background }]}
            edges={['top']}
        >
            <UserInfoHeader />

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <UserProfileSection user={user} />

                <UserInfoCard infoItems={infoItems} />

                <RequestUpdateButton />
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

