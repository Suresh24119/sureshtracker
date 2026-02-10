import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Platform, Linking, ScrollView } from 'react-native';
import { AlertCircle, Settings, CheckCircle2 } from 'lucide-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../../context/ThemeContext';

const BATTERY_PROMPT_KEY = 'battery_optimization_prompt_shown';

interface BatteryOptimizationPromptProps {
    userId?: string;
}

/**
 * 🔋 Battery Optimization Prompt
 * Shows user guide to disable battery optimization for continuous tracking
 * This is CRITICAL for background location tracking to work on Android
 */
export const BatteryOptimizationPrompt: React.FC<BatteryOptimizationPromptProps> = ({ userId }) => {
    const { colors, isDark } = useTheme();
    const [isVisible, setIsVisible] = useState(false);
    const [hasBeenShown, setHasBeenShown] = useState(false);

    useEffect(() => {
        const checkAndShowPrompt = async () => {
            if (Platform.OS !== 'android') {
                return; // Only show on Android
            }

            const shown = await AsyncStorage.getItem(BATTERY_PROMPT_KEY);
            if (!shown) {
                setIsVisible(true);
                setHasBeenShown(true);
            }
        };

        checkAndShowPrompt();
    }, []);

    const handleDismiss = async () => {
        setIsVisible(false);
        await AsyncStorage.setItem(BATTERY_PROMPT_KEY, 'true');
    };

    const openBatterySettings = () => {
        // Deep link to battery settings (works on most Android devices)
        Linking.openURL('intent://com.android.settings/action/BATTERY_SAVER_SETTINGS#Intent;package=com.android.settings;end').catch(() => {
            // Fallback: open general settings
            Linking.openURL('intent://android.settings.APPLICATION_SETTINGS#Intent;package=com.android.settings;end').catch(() => {
                console.warn('Could not open settings');
            });
        });

        handleDismiss();
    };

    if (!isVisible || Platform.OS !== 'android') {
        return null;
    }

    return (
        <Modal
            visible={isVisible}
            transparent
            animationType="fade"
            onRequestClose={handleDismiss}
        >
            <View style={styles.overlay}>
                <View style={[styles.container, { backgroundColor: colors.surface }]}>
                    <View style={[styles.header, { backgroundColor: colors.background, borderBottomWidth: 1, borderBottomColor: colors.border }]}>
                        <AlertCircle size={32} color="#FFA500" />
                        <Text style={[styles.title, { color: colors.text }]}>Enable Continuous Tracking</Text>
                    </View>

                    <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
                        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
                            To keep you ONLINE and track your location in the background, we need your permission.
                        </Text>

                        <View style={[styles.section, { backgroundColor: colors.background, borderColor: colors.border, borderWidth: 1 }]}>
                            <View style={styles.stepHeader}>
                                <View style={[styles.stepNumber, { backgroundColor: colors.primary }]}>
                                    <Text style={styles.stepNumberText}>1</Text>
                                </View>
                                <Text style={[styles.stepTitle, { color: colors.text }]}>Open Battery Settings</Text>
                            </View>
                            <Text style={[styles.stepText, { color: colors.textMuted }]}>
                                Click the button below to open your device battery settings.
                            </Text>
                        </View>

                        <View style={[styles.section, { backgroundColor: colors.background, borderColor: colors.border, borderWidth: 1 }]}>
                            <View style={styles.stepHeader}>
                                <View style={[styles.stepNumber, { backgroundColor: colors.primary }]}>
                                    <Text style={styles.stepNumberText}>2</Text>
                                </View>
                                <Text style={[styles.stepTitle, { color: colors.text }]}>Find "Battery Optimization"</Text>
                            </View>
                            <Text style={[styles.stepText, { color: colors.textMuted }]}>
                                Look for "Battery Optimization", "Battery Saver", or "App Battery Management"
                            </Text>
                        </View>

                        <View style={[styles.section, { backgroundColor: colors.background, borderColor: colors.border, borderWidth: 1 }]}>
                            <View style={styles.stepHeader}>
                                <View style={[styles.stepNumber, { backgroundColor: colors.primary }]}>
                                    <Text style={styles.stepNumberText}>3</Text>
                                </View>
                                <Text style={[styles.stepTitle, { color: colors.text }]}>Select This App</Text>
                            </View>
                            <Text style={[styles.stepText, { color: colors.textMuted }]}>
                                Find "SaaS Tracker" or "Tracker" in the list and tap it.
                            </Text>
                        </View>

                        <View style={[styles.section, { backgroundColor: colors.background, borderColor: colors.border, borderWidth: 1 }]}>
                            <View style={styles.stepHeader}>
                                <View style={[styles.stepNumber, { backgroundColor: colors.primary }]}>
                                    <Text style={styles.stepNumberText}>4</Text>
                                </View>
                                <Text style={[styles.stepTitle, { color: colors.text }]}>Set to "Don't Optimize"</Text>
                            </View>
                            <Text style={[styles.stepText, { color: colors.textMuted }]}>
                                Select "Don't optimize" or "Allow in the background".
                            </Text>
                        </View>

                        <View style={[styles.warningBox, { backgroundColor: isDark ? '#3D2A2A' : '#FFF5F5' }]}>
                            <AlertCircle size={20} color="#FF6B6B" />
                            <Text style={[styles.warningText, { color: '#FF6B6B' }]}>
                                Without this, Android may stop tracking when the screen turns off.
                            </Text>
                        </View>

                        <View style={[styles.benefitsBox, { backgroundColor: isDark ? '#2A3D2A' : '#F5FFF5' }]}>
                            <CheckCircle2 size={20} color="#4CAF50" />
                            <Text style={[styles.benefitText, { color: '#4CAF50' }]}>
                                You'll stay ONLINE and your location will be tracked continuously.
                            </Text>
                        </View>
                    </ScrollView>

                    <View style={[styles.footer, { borderTopColor: colors.border }]}>
                        <TouchableOpacity
                            style={[styles.secondaryButton, { backgroundColor: colors.background }]}
                            onPress={handleDismiss}
                        >
                            <Text style={[styles.secondaryButtonText, { color: colors.text }]}>Later</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.primaryButton, { backgroundColor: colors.primary }]}
                            onPress={openBatterySettings}
                        >
                            <Settings size={20} color="#FFF" />
                            <Text style={styles.primaryButtonText}>Open Settings</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    container: {
        backgroundColor: '#1A1A1A',
        borderRadius: 20,
        maxHeight: '90%',
        width: '100%',
        overflow: 'hidden',
    },
    header: {
        backgroundColor: '#2A2A2A',
        paddingVertical: 20,
        paddingHorizontal: 20,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 20,
    },
    title: {
        fontSize: 20,
        fontWeight: '700',
        color: '#FFFFFF',
        flex: 1,
    },
    content: {
        paddingHorizontal: 20,
        paddingVertical: 20,
    },
    subtitle: {
        fontSize: 14,
        color: '#B0B0B0',
        marginBottom: 20,
        lineHeight: 20,
    },
    section: {
        marginBottom: 20,
        backgroundColor: '#2A2A2A',
        padding: 20,
        borderRadius: 20,
    },
    stepHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
        gap: 20,
    },
    stepNumber: {
        width: 28,
        height: 28,
        borderRadius: 14,
        backgroundColor: '#007AFF',
        justifyContent: 'center',
        alignItems: 'center',
    },
    stepNumberText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#FFFFFF',
    },
    stepTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#FFFFFF',
        flex: 1,
    },
    stepText: {
        fontSize: 13,
        color: '#9A9A9A',
        marginLeft: 20,
        lineHeight: 18,
    },
    warningBox: {
        backgroundColor: '#3D2A2A',
        padding: 20,
        borderRadius: 20,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 20,
        marginVertical: 20,
    },
    warningText: {
        fontSize: 13,
        color: '#FF6B6B',
        flex: 1,
        lineHeight: 18,
    },
    benefitsBox: {
        backgroundColor: '#2A3D2A',
        padding: 20,
        borderRadius: 20,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 20,
        marginBottom: 20,
    },
    benefitText: {
        fontSize: 13,
        color: '#4CAF50',
        flex: 1,
        lineHeight: 18,
    },
    footer: {
        flexDirection: 'row',
        gap: 20,
        padding: 20,
        borderTopWidth: 1,
        borderTopColor: '#2A2A2A',
    },
    secondaryButton: {
        flex: 1,
        paddingVertical: 20,
        borderRadius: 20,
        backgroundColor: '#2A2A2A',
        alignItems: 'center',
    },
    secondaryButtonText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#FFFFFF',
    },
    primaryButton: {
        flex: 1,
        paddingVertical: 20,
        borderRadius: 20,
        backgroundColor: '#007AFF',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        gap: 20,
    },
    primaryButtonText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#FFFFFF',
    },
});

export default BatteryOptimizationPrompt;
