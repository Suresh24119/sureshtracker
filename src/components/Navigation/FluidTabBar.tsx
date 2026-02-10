import React, { useEffect } from 'react';
import { View, TouchableOpacity, StyleSheet, Dimensions, Platform } from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import Animated, {
    useSharedValue,
    withSpring,
    useAnimatedStyle,
    withTiming,
    FadeIn,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { Home, Map as MapIcon, Plus, UserCheck, Receipt, User } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');
const TAB_WIDTH = width / 5;

// Define tabs layout. Middle one is the FAB (Expense or Attendance).
const TABS = [
    { name: 'home', icon: Home, label: 'Home' },
    { name: 'live-map', icon: MapIcon, label: 'Map' },
    { name: 'expense', icon: Receipt, label: 'Expense', isFab: true }, // Central FAB
    { name: 'profile', icon: User, label: 'Profile' },
    { name: 'attendance', icon: UserCheck, label: 'Attendance' }, // Moved to end
];

import { useWindowDimensions } from 'react-native';

export const FluidTabBar = () => {
    const router = useRouter();
    const pathname = usePathname();
    const { colors, isDark } = useTheme();
    const insets = useSafeAreaInsets();
    const { width } = useWindowDimensions();
    const TAB_WIDTH = width / 5;

    const getActiveIndex = () => {
        if (pathname === '/home') return 0;
        if (pathname.includes('live-map')) return 1;
        if (pathname.includes('expense')) return 2;
        if (pathname.includes('profile')) return 3;
        if (pathname.includes('attendance')) return 4;
        return 0; // Default
    };

    const activeIndex = useSharedValue(0);
    // We track the route index specifically
    const currentRouteIndex = getActiveIndex();

    useEffect(() => {
        activeIndex.value = withSpring(currentRouteIndex, {
            damping: 15,
            stiffness: 150,
        });
    }, [currentRouteIndex]);

    const animatedBackgroundStyle = useAnimatedStyle(() => {
        return {
            transform: [
                {
                    translateX: activeIndex.value * TAB_WIDTH,
                },
            ],
        };
    });

    const handlePress = (index: number, tabName: string, isFab: boolean = false) => {
        router.push(`/(tabs)/${tabName}`);
    };

    return (
        <View style={[styles.container, { paddingBottom: insets.bottom, backgroundColor: colors.surface, width: width }]}>

            {/* Fluid Moving Background */}
            <View style={StyleSheet.absoluteFill}>
                <Animated.View style={[styles.fluidCursorContainer, animatedBackgroundStyle, { width: TAB_WIDTH }]}>
                    <Svg width={TAB_WIDTH} height={60}>
                        {/* A "Hill" or "Blob" shape behind the active item */}
                        <Path
                            d={`M15,10 Q${TAB_WIDTH / 2},-15 ${TAB_WIDTH - 15},10 L${TAB_WIDTH - 15},50 Q${TAB_WIDTH / 2},65 15,50 Z`}
                            fill={colors.primary + '20'} // Transparent primary
                        />
                    </Svg>
                </Animated.View>
            </View>

            {/* Tab Items */}
            {TABS.map((tab, index) => {
                const isFab = tab.isFab;
                const isActive = currentRouteIndex === index;
                const Icon = tab.icon;

                // Center FAB is styled differently (Floating Absolute)
                if (isFab) {
                    return (
                        <View key="fab" style={[styles.tabItem, { width: TAB_WIDTH }]} pointerEvents="box-none">
                            <TouchableOpacity
                                style={[styles.fabButton, { backgroundColor: colors.primary, borderColor: colors.background }]}
                                onPress={() => handlePress(index, tab.name, true)}
                                activeOpacity={0.9}
                            >
                                <Icon size={32} color="#FFF" />
                            </TouchableOpacity>
                        </View>
                    );
                }

                return (
                    <TouchableOpacity
                        key={tab.name}
                        style={[styles.tabItem, { width: TAB_WIDTH }]}
                        onPress={() => handlePress(index, tab.name)}
                        activeOpacity={0.7}
                    >
                        <Animated.View style={[
                            styles.iconContainer,
                            isActive && styles.activeIconContainer
                        ]}>
                            <Icon
                                size={24}
                                color={isActive ? colors.primary : colors.textMuted}
                                strokeWidth={isActive ? 2.5 : 2}
                            />
                            {isActive && (
                                <Animated.View entering={FadeIn.duration(200)} style={[styles.dot, { backgroundColor: colors.primary }]} />
                            )}
                        </Animated.View>
                    </TouchableOpacity>
                );
            })}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        height: 70,       // Height of the bar
        width: width,
        alignItems: 'center',
        justifyContent: 'center',
        // Shadow
        shadowColor: "#000",
        shadowOffset: { width: 0, height: -5 },
        shadowOpacity: 0.05,
        shadowRadius: 20,
        elevation: 5,
        borderTopWidth: 0.5,
        borderTopColor: 'rgba(0,0,0,0.05)'
    },
    fluidCursorContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        width: TAB_WIDTH,
        height: 70,
        alignItems: 'center',
        justifyContent: 'center',
    },
    tabItem: {
        width: TAB_WIDTH,
        height: '100%',
        alignItems: 'center',
        justifyContent: 'center',
    },
    fabButton: {
        width: 60,
        height: 60,
        borderRadius: 20,
        marginBottom: 20, // Float upwards
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 8,
        borderWidth: 4,
    },
    iconContainer: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    activeIconContainer: {
        transform: [{ scale: 1.1 }]
    },
    dot: {
        width: 4,
        height: 4,
        borderRadius: 20,
        marginTop: 6,
        position: 'absolute',
        bottom: -10,
    }
});
