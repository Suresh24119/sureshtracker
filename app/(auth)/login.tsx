import React, { useState } from 'react';
import { StyleSheet, View, Text, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Colors, Gradients } from '../../src/constants/colors';
import { MotiView, MotiText } from 'moti';
import { Mail, Lock, ArrowRight, User, Phone, Eye, EyeOff } from 'lucide-react-native';

import { useMutation } from '@tanstack/react-query';
import authService from '../../src/services/auth.service';
import { ENDPOINTS } from '../../src/constants/api';
import { BASE_URL } from '../../src/constants/config';

import { Button } from '../../src/components/UI/Button';
import { authStore } from '../../src/store/auth.store';
import { LogoHorizontal } from '../../src/components/Branding/BrandingAssets';
import { useTheme } from '../../src/context/ThemeContext';

export default function LoginScreen() {
    const { colors, isDark } = useTheme();
    const router = useRouter();
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const loginMutation = useMutation({
        mutationFn: () => authService.login({ phone, password }),
        onSuccess: async (data: any) => {
            console.log('📦 [Login] Response Data Structure:', JSON.stringify(data, null, 2));

            // Extract token and user regardless of whether they are wrapped in a 'data' property
            const token = data.data?.token || data.token;
            const user = data.data?.user || data.user;

            if (!token) {
                console.error('❌ [Login] Token missing in response! Inspect data structure above.');
                alert('Login failed: Token missing in server response.');
                return;
            }

            console.log('🔑 [Login] Success! Token received. Updating store...');
            await authStore.setAuth(token, user);
            console.log('✅ [Login] Store updated. Navigating to Permissions...');
            router.replace('/(auth)/permissions');
        },
        onError: (error: any) => {
            console.error('❌ [Login Screen Error]:', JSON.stringify(error.response?.data || error.message, null, 2));
            const errorMessage = error.response?.data?.message || error.response?.data?.msg || error.message;
            alert(errorMessage || 'Login failed. Please check your credentials.');
        }
    });

    const handleLogin = () => {
        if (!phone || !password) return;
        loginMutation.mutate();
    };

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

                        <View style={styles.inputContainer}>
                            <Phone {...{ size: 20, color: Colors.textMuted, style: styles.inputIcon } as any} />
                            <TextInput
                                style={styles.input}
                                placeholder="Phone Number"
                                placeholderTextColor={Colors.textMuted}
                                value={phone}
                                onChangeText={setPhone}
                                keyboardType="phone-pad"
                            />
                        </View>

                        <View style={styles.inputContainer}>
                            <Lock {...{ size: 20, color: Colors.textMuted, style: styles.inputIcon } as any} />
                            <TextInput
                                style={styles.input}
                                placeholder="Password"
                                placeholderTextColor={Colors.textMuted}
                                value={password}
                                onChangeText={setPassword}
                                secureTextEntry={!showPassword}
                            />
                            <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                                {showPassword ? (
                                    <EyeOff size={20} color={Colors.textMuted} />
                                ) : (
                                    <Eye size={20} color={Colors.textMuted} />
                                )}
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity
                            style={styles.forgotPassword}
                            onPress={() => router.push('/(auth)/forgot-password')}
                        >
                            <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
                        </TouchableOpacity>

                        <Button
                            title="Login"
                            onPress={handleLogin}
                            loading={loginMutation.isPending}
                            icon={ArrowRight}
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
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: Colors.background,
        borderRadius: 16,
        marginBottom: 16,
        paddingHorizontal: 16,
        height: 56,
        borderWidth: 1,
        borderColor: Colors.border,
    },
    inputIcon: {
        marginRight: 10,
    },
    input: {
        flex: 1,
        color: Colors.text,
        fontSize: 15,
        fontWeight: '500',
    },
    forgotPassword: {
        alignSelf: 'flex-end',
        marginBottom: 20,
    },
    forgotPasswordText: {
        color: Colors.primary,
        fontSize: 14,
        fontWeight: '700',
    },
});
