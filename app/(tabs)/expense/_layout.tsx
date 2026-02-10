import { Stack } from 'expo-router';
import { useTheme } from '../../../src/context/ThemeContext';

export default function ExpenseLayout() {
    const { colors } = useTheme();
    return (
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="detail" />
        </Stack>
    );
}
