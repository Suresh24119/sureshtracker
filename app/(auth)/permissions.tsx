import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { MotiView } from 'moti';
import {
    ChevronLeft,
    Navigation,
    Crosshair,
    Lock,
    ArrowRight,
    Camera,
    Image as ImageIcon,
    Settings
} from 'lucide-react-native';

// Theme & Hooks
import { Colors, Gradients } from '../../src/constants/colors';
import { useTheme } from '../../src/context/ThemeContext';
import { usePermissions } from '../../src/hooks/usePermissions';

// Components
import { Button } from '../../src/components/UI/Button';
import { PermissionCategory } from '../../src/components/Auth/PermissionCategory';

export default function PermissionsScreen() {
    const { colors, isDark } = useTheme();
    const router = useRouter();
    const {
        locStatus,
        camStatus,
        galleryStatus,
        handleLocationRequest,
        handleCameraRequest,
        handleLibraryRequest,
        handleContinue
    } = usePermissions();

    return (
        <View style={styles.container}>
            <LinearGradient
                colors={isDark ? Gradients.dark : Gradients.light}
                style={StyleSheet.absoluteFill}
            />

            <SafeAreaView style={styles.safeArea}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                        <ChevronLeft size={20} color={colors.text} />
                    </TouchableOpacity>
                    <View style={{ flex: 1, alignItems: 'center', marginRight: 40 }}>
                        <Text style={[styles.headerTitle, { color: colors.text }]}>Permissions</Text>
                        <Text style={{ fontSize: 9, color: colors.textMuted, fontWeight: '800' }}>Access Levels</Text>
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
                            <Navigation size={44} color={colors.text} fill={colors.text} />
                        </View>
                        <View style={styles.badge}>
                            <Crosshair size={22} color={colors.primary} />
                        </View>
                    </MotiView>

                    <MotiView
                        from={{ opacity: 0, translateY: 20 }}
                        animate={{ opacity: 1, translateY: 0 }}
                        transition={{ type: 'timing', duration: 800, delay: 400 }}
                        style={styles.content}
                    >
                        <Text style={[styles.title, { color: colors.text }]}>Data & Security Access</Text>
                        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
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
                                colors={colors}
                            />
                            <PermissionCategory
                                icon={Camera}
                                title="Camera"
                                desc="Capture selfie attendance and receipts."
                                status={camStatus}
                                onAction={handleCameraRequest}
                                delay={700}
                                colors={colors}
                            />
                            <PermissionCategory
                                icon={ImageIcon}
                                title="Gallery"
                                desc="Upload saved images for expense claims."
                                status={galleryStatus}
                                onAction={handleLibraryRequest}
                                delay={800}
                                colors={colors}
                            />
                        </View>

                        <View style={styles.privacyContainer}>
                            <Lock size={16} color={colors.textMuted} />
                            <View style={styles.privacyTextContainer}>
                                <Text style={[styles.privacyTitle, { color: colors.textMuted }]}>PRIVACY GUARANTEED</Text>
                                <Text style={[styles.privacyDesc, { color: colors.textMuted }]}>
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
                        <Text style={[styles.settingsLinkText, { color: colors.textMuted }]}>System Settings</Text>
                    </TouchableOpacity>
                </MotiView>
            </SafeAreaView>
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
        textAlign: 'center',
        lineHeight: 26,
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 12,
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
        letterSpacing: 0.5,
        marginBottom: 1,
    },
    privacyDesc: {
        fontSize: 10,
        textAlign: 'center',
        lineHeight: 14,
        paddingHorizontal: 20,
    },
    footer: {
        paddingHorizontal: 20,
        paddingBottom: 20,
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
        textDecorationLine: 'underline',
    }
});
