import React from 'react';
import { View, TextInput, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { Phone, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react-native';
import { Colors } from '../../constants/colors';
import { Button } from '../UI/Button';

interface LoginFormProps {
    phone: string;
    setPhone: (text: string) => void;
    password: string;
    setPassword: (text: string) => void;
    showPassword: boolean;
    setShowPassword: (show: boolean) => void;
    onLogin: () => void;
    isPending: boolean;
    onForgotPassword: () => void;
}

export const LoginForm = ({
    phone,
    setPhone,
    password,
    setPassword,
    showPassword,
    setShowPassword,
    onLogin,
    isPending,
    onForgotPassword
}: LoginFormProps) => {
    return (
        <>
            <View style={styles.inputContainer}>
                <Phone size={20} color={Colors.textMuted} style={styles.inputIcon} />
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
                <Lock size={20} color={Colors.textMuted} style={styles.inputIcon} />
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
                onPress={onForgotPassword}
            >
                <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
            </TouchableOpacity>

            <Button
                title="Login"
                onPress={onLogin}
                loading={isPending}
                icon={ArrowRight}
            />
        </>
    );
};

const styles = StyleSheet.create({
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
