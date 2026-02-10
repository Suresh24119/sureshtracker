import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Alert, ScrollView, Linking, AppState, AppStateStatus } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import * as Location from 'expo-location';
import { Colors, Gradients } from '../../src/constants/colors';
import { MotiView } from 'moti';
import { ChevronLeft, Navigation, Crosshair, TrendingUp, Clock, Shield, Lock, ArrowRight, Camera, Image as ImageIcon, Settings, Info } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';

import { Button } from '../../src/components/UI/Button';

import { useTheme } from '../../src/context/ThemeContext';

const PermissionCategory = ({ icon: Icon, title, desc, delay, status, onAction }: any) => {
    const { colors } = useTheme();
    const isGranted = status === 'granted';

    return (
        <MotiView
            from={{ opacity: 0, translateY: 10 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: 'timing', delay }}
            style={[styles.categoryCard, { backgroundColor: colors.surface, borderColor: isGranted ? '#00b894' : colors.border }]}
        >
            <View style={styles.categoryHeader}>
                <View style={[styles.categoryIconContainer, { backgroundColor: isGranted ? '#00b89420' : colors.primary + '10' }]}>
                    <Icon size={20} color={isGranted ? '#00b894' : colors.primary} />
                </View>
                <View style={styles.categoryInfo}>
                    <Text style={[styles.categoryTitle, { color: colors.text }]}>{title}</Text>
                    <View style={[styles.statusBadge, { backgroundColor: isGranted ? '#00b89420' : '#ff767520' }]}>
                        <Text style={[styles.statusText, { color: isGranted ? '#00b894' : '#d63031' }]}>
                            {isGranted ? 'Granted' : 'Required'}
                        </Text>
                    </View>
                </View>
                {!isGranted && (
                    <TouchableOpacity style={[styles.actionBtn, { backgroundColor: colors.primary }]} onPress={onAction}>
                        <Text style={styles.actionBtnText}>Enable</Text>
                    </TouchableOpacity>
                )}
            </View>
            <Text style={[styles.categoryDesc, { color: colors.textMuted }]}>{desc}</Text>

            <View style={styles.whySection}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                    <Info size={12} color={colors.primary} />
                    <Text style={[styles.whyTitle, { color: colors.primary }]}>Why we need this?</Text>
                </View>
                <Text style={[styles.whyText, { color: colors.textMuted }]}>
                    {title === 'Location' ? 'Required to track your attendance and movement during office hours automatically.' :
                        title === 'Camera' ? 'Used to take selfies for daily attendance and capturing images of physical receipts.' :
                            'Needed to upload existing expense invoices or receipt photos from your device gallery.'}
                </Text>

                {title === 'Location' && !isGranted && (
                    <View style={styles.tipBox}>
                        <ArrowRight size={10} color="#e17055" />
                        <Text style={styles.tipText}>Tip: Select "Allow all the time" in settings for continuous tracking.</Text>
                    </View>
                )}
            </View>
        </MotiView>
    );
};

export default function PermissionsScreen() {
    const { colors, isDark } = useTheme();
    const router = useRouter();

    const [locStatus, setLocStatus] = React.useState<string | null>(null);
    const [camStatus, setCamStatus] = React.useState<string | null>(null);
    const [galleryStatus, setGalleryStatus] = React.useState<string | null>(null);

    React.useEffect(() => {
        checkAllStatuses();

        // 🔄 Refresh status when user returns from settings
        const subscription = AppState.addEventListener('change', (nextAppState: AppStateStatus) => {
            if (nextAppState === 'active') {
                checkAllStatuses();
            }
        });

        return () => subscription.remove();
    }, []);

    const checkAllStatuses = async () => {
        const { status: fg } = await Location.getForegroundPermissionsAsync();
        const { status: bg } = await Location.getBackgroundPermissionsAsync();
        setLocStatus(fg === 'granted' && bg === 'granted' ? 'granted' : 'denied');

        const { status: cam } = await ImagePicker.getCameraPermissionsAsync();
        setCamStatus(cam);

        const { status: gall } = await ImagePicker.getMediaLibraryPermissionsAsync();
        setGalleryStatus(gall);
    };

    const handleLocationRequest = async () => {
        const { status: fgStatus, canAskAgain: canAskFg } = await Location.requestForegroundPermissionsAsync();
        if (fgStatus !== 'granted') {
            if (!canAskFg) Linking.openSettings();
            checkAllStatuses();
            return;
        }

        const { status: bgStatus, canAskAgain: canAskBg } = await Location.requestBackgroundPermissionsAsync();
        if (bgStatus !== 'granted') {
            // Android 11+ often requires manual settings if not granted immediately
            if (!canAskBg) {
                Linking.openSettings();
            }
        }
        checkAllStatuses();
    };

    const handleCameraRequest = async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted' && status !== 'undetermined') {
            Linking.openSettings();
        }
        checkAllStatuses();
    };

    const handleLibraryRequest = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted' && status !== 'undetermined') {
            Linking.openSettings();
        }
        checkAllStatuses();
    };

    const handleContinue = async () => {
        // 1. Check & Request Location
        const { status: fg } = await Location.getForegroundPermissionsAsync();
        const { status: bg } = await Location.getBackgroundPermissionsAsync();

        if (fg !== 'granted' || bg !== 'granted') {
            await handleLocationRequest();
            return; // Wait for user to interact with system prompt
        }

        // 2. Check & Request Camera
        const { status: cam } = await ImagePicker.getCameraPermissionsAsync();
        if (cam !== 'granted') {
            await handleCameraRequest();
            return;
        }

        // 3. Check & Request Gallery
        const { status: gall } = await ImagePicker.getMediaLibraryPermissionsAsync();
        if (gall !== 'granted') {
            await handleLibraryRequest();
            return;
        }

        // 🎉 All granted!
        router.replace('/(tabs)/home');
    };

    return (
        <View style={styles.container}>
            <LinearGradient
                colors={isDark ? Gradients.dark : Gradients.light}
                style={StyleSheet.absoluteFill}
            />

            <SafeAreaView style={styles.safeArea}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                        <ChevronLeft {...{ size: 20, color: Colors.text } as any} />
                    </TouchableOpacity>
                    <View style={{ flex: 1, alignItems: 'center', marginRight: 40 }}>
                        <Text style={[styles.headerTitle, { color: Colors.text }]}>Permissions</Text>
                        <Text style={{ fontSize: 9, color: Colors.textMuted, fontWeight: '800' }}>Access Levels</Text>
                    </View>
                </View>

                <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                    <MotiView
                        from={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ type: 'spring', delay: 200 }}
                        style={styles.illustrationCard}
                    >
                        <View style={styles.iconBox}>
                            <Navigation {...{ size: 44, color: Colors.text, fill: Colors.text } as any} />
                        </View>
                        <View style={styles.badge}>
                            <Crosshair {...{ size: 22, color: Colors.primary } as any} />
                        </View>
                    </MotiView>

                    <MotiView
                        from={{ opacity: 0, translateY: 20 }}
                        animate={{ opacity: 1, translateY: 0 }}
                        transition={{ type: 'timing', duration: 800, delay: 400 }}
                        style={styles.content}
                    >
                        <Text style={styles.title}>Data & Security Access</Text>
                        <Text style={styles.subtitle}>
                            Please grant the following permissions to ensure a seamless experience. We prioritize your privacy above all.
                        </Text>

                        <View style={styles.categoriesContainer}>
                            <PermissionCategory
                                icon={Navigation}
                                title="Location"
                                desc="Foreground & Background tracking for attendance."
                                status={locStatus}
                                onAction={handleLocationRequest}
                                delay={600}
                            />
                            <PermissionCategory
                                icon={Camera}
                                title="Camera"
                                desc="Capture selfie attendance and receipts."
                                status={camStatus}
                                onAction={handleCameraRequest}
                                delay={700}
                            />
                            <PermissionCategory
                                icon={ImageIcon}
                                title="Gallery"
                                desc="Upload saved images for expense claims."
                                status={galleryStatus}
                                onAction={handleLibraryRequest}
                                delay={800}
                            />
                        </View>

                        <View style={styles.privacyContainer}>
                            <Lock {...{ size: 16, color: Colors.textMuted } as any} />
                            <View style={styles.privacyTextContainer}>
                                <Text style={styles.privacyTitle}>PRIVACY GUARANTEED</Text>
                                <Text style={styles.privacyDesc}>
                                    Your data is encrypted and never shared with third parties. You can change this in settings anytime.
                                </Text>
                            </View>
                        </View>
                    </MotiView>
                </ScrollView>

                <MotiView
                    from={{ opacity: 0, translateY: 20 }}
                    animate={{ opacity: 1, translateY: 0 }}
                    transition={{ type: 'timing', delay: 1000 }}
                    style={styles.footer}
                >
                    <Button
                        title="Done & Continue"
                        onPress={handleContinue}
                        icon={ArrowRight}
                    />
                    <TouchableOpacity
                        style={styles.settingsLink}
                        onPress={() => Linking.openSettings()}
                    >
                        <Settings size={14} color={colors.textMuted} />
                        <Text style={styles.settingsLinkText}>System Settings</Text>
                    </TouchableOpacity>
                </MotiView>
            </SafeAreaView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    safeArea: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingTop: 10,
        marginBottom: 20,
    },
    backButton: {
        width: 40,
        height: 40,
        justifyContent: 'center',
    },
    headerTitle: {
        fontSize: 15,
        fontWeight: '800',
        color: Colors.text,
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingBottom: 20,
    },
    illustrationCard: {
        height: 140,
        backgroundColor: Colors.glass,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
        borderWidth: 1,
        borderColor: Colors.glassBorder,
        overflow: 'hidden',
    },
    iconBox: {
        backgroundColor: Colors.primary,
        width: 50,
        height: 50,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 6,
    },
    badge: {
        position: 'absolute',
        bottom: 35,
        right: '42%',
        backgroundColor: Colors.surface,
        padding: 6,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    content: {
        alignItems: 'center',
    },
    title: {
        fontSize: 20,
        fontWeight: '800',
        color: Colors.text,
        textAlign: 'center',
        lineHeight: 26,
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 12,
        color: Colors.textMuted,
        textAlign: 'center',
        lineHeight: 18,
        marginBottom: 12,
        paddingHorizontal: 20,
    },
    categoriesContainer: {
        width: '100%',
        gap: 12,
        marginBottom: 20,
    },
    categoryCard: {
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    categoryHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    categoryIconContainer: {
        width: 40,
        height: 40,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    categoryInfo: {
        flex: 1,
    },
    categoryTitle: {
        fontSize: 16,
        fontWeight: '900',
        letterSpacing: -0.5,
    },
    statusBadge: {
        alignSelf: 'flex-start',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
        marginTop: 2,
    },
    statusText: {
        fontSize: 9,
        fontWeight: '900',
        textTransform: 'uppercase',
    },
    actionBtn: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
    },
    actionBtnText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '900',
    },
    categoryDesc: {
        fontSize: 12,
        lineHeight: 18,
        marginBottom: 12,
    },
    whySection: {
        borderTopWidth: 1,
        borderTopColor: 'rgba(0,0,0,0.05)',
        paddingTop: 10,
    },
    whyTitle: {
        fontSize: 10,
        fontWeight: '900',
        textTransform: 'uppercase',
        marginLeft: 6,
        letterSpacing: 0.5,
    },
    whyText: {
        fontSize: 11,
        lineHeight: 16,
        fontStyle: 'italic',
    },
    settingsLink: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 15,
        gap: 6,
    },
    settingsLinkText: {
        fontSize: 12,
        fontWeight: '700',
        color: Colors.textMuted,
        textDecorationLine: 'underline',
    },
    tipBox: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 8,
        backgroundColor: '#e1705510',
        padding: 6,
        borderRadius: 6,
        gap: 4,
    },
    tipText: {
        fontSize: 10,
        fontWeight: '700',
        color: '#e17055',
    },
    privacyContainer: {
        flexDirection: 'column',
        alignItems: 'center',
        marginBottom: 12,
    },
    privacyTextContainer: {
        alignItems: 'center',
        marginTop: 4,
    },
    privacyTitle: {
        fontSize: 9,
        fontWeight: '800',
        color: Colors.textMuted,
        letterSpacing: 0.5,
        marginBottom: 1,
    },
    privacyDesc: {
        fontSize: 10,
        color: Colors.textMuted,
        textAlign: 'center',
        lineHeight: 14,
        paddingHorizontal: 20,
    },
    footer: {
        paddingHorizontal: 20,
        paddingBottom: 20,
    },
    primaryButton: {
        height: 64,
        borderRadius: 32,
        overflow: 'hidden',
        marginBottom: 16,
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 6,
    },
    gradientButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    primaryButtonText: {
        color: Colors.text,
        fontSize: 18,
        fontWeight: '700',
        marginRight: 10,
    },
    secondaryButton: {
        alignItems: 'center',
        paddingVertical: 10,
    },
    secondaryButtonText: {
        color: Colors.textMuted,
        fontSize: 16,
        fontWeight: '600',
    },
});
