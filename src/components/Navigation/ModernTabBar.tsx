import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Home, Map as MapIcon, Clock, MessageSquare, User } from 'lucide-react-native';

import { useTheme } from '../../context/ThemeContext';

const { width } = Dimensions.get('window');

export const ModernTabBar = ({ state, descriptors, navigation }: any) => {
    const { colors } = useTheme();
    const insets = useSafeAreaInsets();

    return (
        <View style={styles.outerContainer}>
            <View style={[styles.container, { backgroundColor: colors.surface, bottom: insets.bottom + 10 }]}>
                {state.routes.map((route: any, index: number) => {
                    const { options } = descriptors[route.key];

                    // Filter: Only show Home, Attendance, and Expense in the navbar
                    const allowedRoutes = ['home', 'attendance', 'expense'];
                    if (options.href === null || !allowedRoutes.includes(route.name)) {
                        return null;
                    }

                    const label =
                        options.tabBarLabel !== undefined
                            ? options.tabBarLabel
                            : options.title !== undefined
                                ? options.title
                                : route.name;

                    const isFocused = state.index === index;

                    const onPress = () => {
                        const event = navigation.emit({
                            type: 'tabPress',
                            target: route.key,
                            canPreventDefault: true,
                        });

                        if (!isFocused && !event.defaultPrevented) {
                            navigation.navigate(route.name, route.params);
                        }
                    };

                    const onLongPress = () => {
                        navigation.emit({
                            type: 'tabLongPress',
                            target: route.key,
                        });
                    };

                    const Icon = options.tabBarIcon ? options.tabBarIcon : Home;

                    return (
                        <TouchableOpacity
                            key={index}
                            accessibilityRole="button"
                            accessibilityState={isFocused ? { selected: true } : {}}
                            accessibilityLabel={options.tabBarAccessibilityLabel}
                            testID={options.tabBarTestID}
                            onPress={onPress}
                            onLongPress={onLongPress}
                            style={styles.tabItem}
                        >
                            <View style={styles.iconWrapper}>
                                {typeof options.tabBarIcon === 'function' ? (
                                    options.tabBarIcon({
                                        color: isFocused ? colors.primary : colors.textMuted,
                                        size: 24
                                    })
                                ) : (
                                    <Home color={isFocused ? colors.primary : colors.textMuted} size={24} />
                                )}
                            </View>
                            <Text style={[
                                styles.label,
                                { color: isFocused ? colors.primary : colors.textMuted }
                            ]}>
                                {label}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    outerContainer: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        alignItems: 'center',
        backgroundColor: 'transparent',
        zIndex: 1000,
    },
    container: {
        flexDirection: 'row',
        width: width * 0.92,
        height: 65,
        borderRadius: 35,
        alignItems: 'center',
        justifyContent: 'space-around',
        paddingHorizontal: 10,
        // Elevation for Android
        elevation: 10,
        // Shadow for iOS
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
    },
    tabItem: {
        alignItems: 'center',
        justifyContent: 'center',
        flex: 1,
    },
    iconWrapper: {
        marginBottom: 4,
    },
    label: {
        fontSize: 10,
        fontWeight: '600',
    }
});
