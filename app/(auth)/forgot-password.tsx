import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, ShieldAlert } from 'lucide-react-native';

// Theme & Hooks
import { useTheme } from '../../src/context/ThemeContext';
import { useForgotPassword } from '../../src/hooks/useForgotPassword';

// Components
import { Button } from '../../src/components/UI/Button';
import { ContactAdminCard } from '../../src/components/Auth/ContactAdminCard';

export default function ForgotPasswordScreen() {
    const { colors } = useTheme();
    const { handleCall, handleEmail, handleBack } = useForgotPassword();

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={styles.header}>
                <TouchableOpacity onPress={handleBack} style={styles.backButton}>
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

                <ContactAdminCard
                    colors={colors}
                    onCall={handleCall}
                    onEmail={handleEmail}
                />

                <Button
                    title="Back to Login"
                    onPress={handleBack}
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
    }
});
