import React from 'react';
import {
    TouchableOpacity,
    Text,
    StyleSheet,
    ActivityIndicator,
    ViewStyle,
    TextStyle
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Gradients } from '../../constants/colors';
import { LucideIcon } from 'lucide-react-native';

interface ButtonProps {
    title: string;
    onPress: () => void;
    loading?: boolean;
    disabled?: boolean;
    style?: ViewStyle;
    textStyle?: TextStyle;
    variant?: 'primary' | 'secondary' | 'danger' | 'glass' | 'outline';
    icon?: LucideIcon;
}

export const Button = ({
    title,
    onPress,
    loading,
    disabled,
    style,
    textStyle,
    variant = 'primary',
    icon: Icon
}: ButtonProps) => {
    const getColors = () => {
        switch (variant) {
            case 'primary': return Gradients.primary;
            case 'danger': return [Colors.error, Colors.accent];
            case 'glass': return Gradients.glass;
            case 'outline': return ['transparent', 'transparent'];
            default: return [Colors.surface, Colors.surface];
        }
    };

    return (
        <TouchableOpacity
            style={[styles.button, (variant === 'secondary' || variant === 'outline') && styles.secondary, style, (disabled || loading) && styles.disabled]}
            onPress={onPress}
            disabled={disabled || loading}
            activeOpacity={0.8}
        >
            <LinearGradient
                colors={getColors() as any}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.gradient}
            >
                {loading ? (
                    <ActivityIndicator color="#fff" />
                ) : (
                    <>
                        <Text style={[
                            styles.text,
                            (variant === 'secondary' || variant === 'outline') && styles.secondaryText,
                            textStyle
                        ]}>
                            {title}
                        </Text>
                        {Icon && <Icon {...{ size: 20, color: '#fff', style: styles.icon } as any} />}
                    </>
                )}
            </LinearGradient>
        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    button: {
        height: 56,
        borderRadius: 20,
        overflow: 'hidden',
        width: '100%',
    },
    gradient: {
        flex: 1,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 20,
    },
    secondary: {
        borderWidth: 1,
        borderColor: Colors.border,
    },
    text: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
        letterSpacing: 0.5,
    },
    secondaryText: {
        color: Colors.text,
    },
    disabled: {
        opacity: 0.6,
    },
    icon: {
        marginLeft: 8,
    }
});

export default Button;
