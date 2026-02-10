import { Stack } from 'expo-router';
import { useTheme } from '../../../src/context/ThemeContext';

export default function AttendanceLayout() {
    const { colors } = useTheme();
    return (
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="[date]" />
        </Stack>
    );
}
