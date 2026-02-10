import React, { useState, useEffect } from 'react';
import { StyleSheet, View, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

// Theme & Context
import { useTheme } from '../../src/context/ThemeContext';
import { useAuthStore } from '../../src/store/auth.store';

// Hooks
import { useBackgroundTask } from '../../src/hooks/useBackgroundTask';
import { useHomeData } from '../../src/hooks/useHomeData';

// Components
import { NeuralStatusLine } from '../../src/components/UI/NeuralStatusLine';
import { OverflowMenu } from '../../src/components/Navigation/OverflowMenu';
import { HomeHeader, PeriodSelector, AttendanceCalendar, PerformanceCards } from '../../src/components/Home';

// Utils
import { requestCameraPermission, requestGalleryPermission } from '../../src/utils/permissions';

export default function HomeScreen() {
    const router = useRouter();
    const { colors } = useTheme();
    const { user } = useAuthStore();
    const { isTracking } = useBackgroundTask();
    const [menuVisible, setMenuVisible] = useState(false);

    // Custom Hook for Data & Logic
    const {
        selectedMonth,
        setSelectedMonth,
        selectedYear,
        performance,
        performanceLoading,
        attendanceLoading,
        calendarDays,
        changeYear
    } = useHomeData();

    // Permissions on mount
    useEffect(() => {
        const askPermissions = async () => {
            console.log('📸 [Home] Requesting Camera & Gallery permissions...');
            await requestCameraPermission();
            await requestGalleryPermission();
        };

        const timer = setTimeout(askPermissions, 1500);
        return () => clearTimeout(timer);
    }, []);

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <NeuralStatusLine isActive={isTracking} />
            <SafeAreaView style={styles.safeArea} edges={['top']}>
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    <HomeHeader
                        user={user}
                        colors={colors}
                        onPressMenu={() => setMenuVisible(true)}
                        onPressAvatar={() => { }}
                    />

                    <PeriodSelector
                        selectedMonth={selectedMonth}
                        setSelectedMonth={setSelectedMonth}
                        selectedYear={selectedYear}
                        changeYear={changeYear}
                        colors={colors}
                    />

                    <AttendanceCalendar
                        calendarDays={calendarDays}
                        colors={colors}
                        isLoading={attendanceLoading}
                        onPressViewAll={() => router.push('/(tabs)/attendance')}
                    />

                    <PerformanceCards
                        performance={performance}
                        colors={colors}
                        isLoading={performanceLoading}
                    />
                </ScrollView>
            </SafeAreaView>

            <OverflowMenu visible={menuVisible} onClose={() => setMenuVisible(false)} />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    safeArea: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: 100,
    }
});
