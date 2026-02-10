import React from 'react';
import { StyleSheet, View, Text, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { MotiView } from 'moti';

// Theme & Constants
import { Colors, Gradients } from '../../src/constants/colors';
import { useTheme } from '../../src/context/ThemeContext';

// Hooks
import { useLogin } from '../../src/hooks/useLogin';

// Components
import { LoginForm } from '../../src/components/Auth/LoginForm';
import { LogoHorizontal } from '../../src/components/Branding/BrandingAssets';

export default function LoginScreen() {
    const { isDark } = useTheme();
    const router = useRouter();
    const {
        phone,
        setPhone,
        password,
        setPassword,
        showPassword,
        setShowPassword,
        loginMutation,
        handleLogin,
    } = useLogin();

    return (
        <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
            <LinearGradient
                colors={isDark ? Gradients.dark : Gradients.light}
                style={StyleSheet.absoluteFill}
            />

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{ flex: 1 }}
            >
                <ScrollView contentContainerStyle={styles.scrollContent}>
                    <MotiView
                        from={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ type: 'spring', delay: 200 }}
                        style={styles.form}
                    >
                        <View style={styles.header}>
                            <View style={{ alignItems: 'center', marginBottom: 15 }}>
                                <LogoHorizontal size={140} isDark={isDark} />
                            </View>
                            <Text style={[styles.title, { textAlign: 'center' }]}>Welcome Back</Text>
                            <Text style={[styles.subtitle, { textAlign: 'center' }]}>Sign in to continue tracking your progress</Text>
                        </View>

                        <LoginForm
                            phone={phone}
                            setPhone={setPhone}
                            password={password}
                            setPassword={setPassword}
                            showPassword={showPassword}
                            setShowPassword={setShowPassword}
                            onLogin={handleLogin}
                            isPending={loginMutation.isPending}
                            onForgotPassword={() => router.push('/(auth)/forgot-password')}
                        />
                    </MotiView>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
    },
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: 20,
        paddingTop: 15,
        paddingBottom: 20,
        justifyContent: 'center',
    },
    header: {
        marginBottom: 12,
        alignItems: 'center',
    },
    title: {
        fontSize: 22,
        fontWeight: 'bold',
        color: Colors.text,
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 13,
        color: Colors.textMuted,
        lineHeight: 18,
    },
    form: {
        backgroundColor: Colors.surface,
        padding: 35,
        borderRadius: 28,
        minHeight: 450,
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: Colors.border,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.2,
        shadowRadius: 15,
        elevation: 10,
    }
});
