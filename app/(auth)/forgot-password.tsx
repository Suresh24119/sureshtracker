import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Linking, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ArrowLeft, Phone, Mail, ShieldAlert } from 'lucide-react-native';
import { useTheme } from '../../src/context/ThemeContext';
import { Button } from '../../src/components/UI/Button';

export default function ForgotPasswordScreen() {
    const { colors } = useTheme();
    const router = useRouter();

    const handleCall = () => {
        Linking.openURL('tel:+919876543210');
    };

    const handleEmail = () => {
        Linking.openURL('mailto:admin@salestruacker.com');
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
                    <ArrowLeft size={24} color={colors.text} />
                </TouchableOpacity>
                <Text style={[styles.headerTitle, { color: colors.text }]}>Reset Password</Text>
            </View>

            <View style={styles.content}>
                <View style={[styles.iconContainer, { backgroundColor: colors.primary + '15' }]}>
                    <ShieldAlert size={64} color={colors.primary} />
                </View>

                <Text style={[styles.title, { color: colors.text }]}>Contact Admin</Text>
                <Text style={[styles.subtitle, { color: colors.textMuted }]}>
                    For security reasons, please contact your system administrator to reset your password.
                </Text>

                <View style={[styles.contactCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <TouchableOpacity style={styles.contactItem} onPress={handleCall}>
                        <View style={[styles.contactIcon, { backgroundColor: colors.success + '15' }]}>
                            <Phone size={24} color={colors.success} />
                        </View>
                        <View style={styles.contactInfo}>
                            <Text style={[styles.contactLabel, { color: colors.textMuted }]}>Admin Phone</Text>
                            <Text style={[styles.contactValue, { color: colors.text }]}>+91 98765 43210</Text>
                        </View>
                    </TouchableOpacity>

                    <View style={[styles.divider, { backgroundColor: colors.border }]} />

                    <TouchableOpacity style={styles.contactItem} onPress={handleEmail}>
                        <View style={[styles.contactIcon, { backgroundColor: colors.primary + '15' }]}>
                            <Mail size={24} color={colors.primary} />
                        </View>
                        <View style={styles.contactInfo}>
                            <Text style={[styles.contactLabel, { color: colors.textMuted }]}>Admin Email</Text>
                            <Text style={[styles.contactValue, { color: colors.text }]}>admin@salestruacker.com</Text>
                        </View>
                    </TouchableOpacity>
                </View>

                <Button
                    title="Back to Login"
                    onPress={() => router.back()}
                    variant="outline"
                    style={{ marginTop: 24 }}
                />
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 15,
    },
    backButton: {
        marginRight: 15,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    content: {
        flex: 1,
        padding: 24,
        alignItems: 'center',
    },
    iconContainer: {
        width: 120,
        height: 120,
        borderRadius: 60,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
        marginTop: 40,
    },
    title: {
        fontSize: 24,
        fontWeight: '900',
        marginBottom: 12,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 16,
        textAlign: 'center',
        lineHeight: 24,
        marginBottom: 32,
    },
    contactCard: {
        width: '100%',
        borderRadius: 16,
        borderWidth: 1,
        padding: 8,
    },
    contactItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
    },
    contactIcon: {
        width: 48,
        height: 48,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    contactInfo: {
        flex: 1,
    },
    contactLabel: {
        fontSize: 12,
        fontWeight: '600',
        textTransform: 'uppercase',
        marginBottom: 4,
    },
    contactValue: {
        fontSize: 16,
        fontWeight: '700',
    },
    divider: {
        height: 1,
        width: '100%',
    }
});
