import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Tabs, useSegments } from 'expo-router';
import { Colors } from '../../src/constants/colors';
import { Home, DollarSign, Receipt, UserCheck } from 'lucide-react-native';

import { useResponsive } from '../../src/hooks/useResponsive';
import { Sidebar } from '../../src/components/Navigation/Sidebar';
import { TrackingAutoStart } from '../../src/components/Navigation/TrackingAutoStart';
import { useTheme } from '../../src/context/ThemeContext';

import { ModernTabBar } from '../../src/components/Navigation/ModernTabBar';

export default function TabLayout() {
    const { isDesktop } = useResponsive();
    const { colors } = useTheme();
    const segments = useSegments() as string[];

    return (
        <View style={styles.container}>
            {isDesktop && <Sidebar />}
            <TrackingAutoStart />

            <View style={styles.content}>
                <Tabs
                    tabBar={(props) => {
                        // Check if we are in the attendance tab and deep navigating (detail screen)
                        // segments example: ['(tabs)', 'attendance', '2024-02-09']
                        // Avoid hiding on index if segments include 'index' explicitly, though usually it's length 2
                        const isAttendanceDetails =
                            segments[1] === 'attendance' &&
                            segments.length > 2 &&
                            segments[2] !== 'index';

                        const isAddExpense = segments[1] === 'add-expense';

                        // Check if we are in the expense tab and deep navigating (detail screen)
                        // segments example: ['(tabs)', 'expense', 'detail']
                        const isExpenseDetails =
                            segments[1] === 'expense' &&
                            segments.length > 2 &&
                            segments[2] !== 'index';

                        if (isAttendanceDetails || isAddExpense || isExpenseDetails) return null;
                        return <ModernTabBar {...props} />;
                    }}
                    screenOptions={{
                        headerShown: false,
                    }}
                >
                    <Tabs.Screen
                        name="home"
                        options={{
                            title: 'Home',
                            tabBarIcon: ({ color, size }) => <Home size={size} color={color} />,
                        }}
                    />
                    <Tabs.Screen
                        name="expense"
                        options={{
                            title: 'Expense',
                            tabBarIcon: ({ color, size }) => <Receipt size={size} color={color} />,
                        }}
                    />
                    <Tabs.Screen
                        name="attendance"
                        options={{
                            title: 'Attendance',
                            tabBarIcon: ({ color, size }) => <UserCheck size={size} color={color} />,
                        }}
                    />
                    <Tabs.Screen
                        name="add-expense"
                        options={{
                            href: null,
                            title: 'Add Expense',
                            tabBarIcon: ({ color, size }) => <DollarSign size={size} color={color} />,
                        }}
                    />
                </Tabs>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        flexDirection: 'row',
        backgroundColor: Colors.background,
    },
    content: {
        flex: 1,
    }
});

