import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, Dimensions } from 'react-native';
import { useTheme } from '../../context/ThemeContext';
import { X, CheckCircle, AlertTriangle, Info } from 'lucide-react-native';

const { width } = Dimensions.get('window');

export interface AlertAction {
    text: string;
    onPress?: () => void;
    style?: 'default' | 'cancel' | 'destructive';
}

export interface CustomAlertProps {
    visible: boolean;
    title: string;
    message: string;
    type?: 'success' | 'error' | 'warning' | 'info';
    actions?: AlertAction[];
    onClose: () => void;
}

export const CustomAlert: React.FC<CustomAlertProps> = ({
    visible,
    title,
    message,
    type = 'info',
    actions = [],
    onClose
}) => {
    const { colors } = useTheme();

    if (!visible) return null;

    const getIcon = () => {
        switch (type) {
            case 'success':
                return <CheckCircle size={40} color={colors.success} />;
            case 'error':
                return <X size={40} color={colors.error} />;
            case 'warning':
                return <AlertTriangle size={40} color={colors.secondary} />; // Using secondary as warning color if dedicated warning not avail
            default:
                return <Info size={40} color={colors.primary} />;
        }
    };

    const defaultActions: AlertAction[] = [{ text: 'OK', onPress: onClose, style: 'default' }];
    const activeActions = actions.length > 0 ? actions : defaultActions;

    return (
        <Modal
            transparent
            visible={visible}
            animationType="fade"
            onRequestClose={onClose}
        >
            <View style={styles.overlay}>
                <View style={[styles.container, { backgroundColor: colors.surface }]}>
                    <View style={styles.header}>
                        <View style={[styles.iconContainer, { backgroundColor: colors.background }]}>
                            {getIcon()}
                        </View>
                    </View>

                    {title ? <Text style={[styles.title, { color: colors.text }]}>{title}</Text> : null}
                    {message ? <Text style={[styles.message, { color: colors.textMuted }]}>{message}</Text> : null}

                    <View style={styles.footer}>
                        {activeActions.map((action, index) => (
                            <TouchableOpacity
                                key={index}
                                activeOpacity={0.7}
                                style={[
                                    styles.button,
                                    {
                                        backgroundColor: action.style === 'cancel' ? colors.background :
                                            action.style === 'destructive' ? colors.error : colors.primary,
                                        flex: activeActions.length > 1 ? 1 : 0,
                                        width: activeActions.length === 1 ? '100%' : undefined
                                    }
                                ]}
                                onPress={() => {
                                    if (action.onPress) action.onPress();
                                    onClose();
                                }}
                            >
                                <Text style={[
                                    styles.buttonText,
                                    { color: action.style === 'cancel' ? colors.text : '#fff' }
                                ]}>
                                    {action.text}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.6)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    container: {
        width: '100%',
        maxWidth: 340,
        borderRadius: 24,
        padding: 24,
        alignItems: 'center',
        elevation: 10,
        shadowColor: "#000",
        shadowOpacity: 0.25,
        shadowRadius: 20,
        shadowOffset: { width: 0, height: 10 },
    },
    header: {
        marginBottom: 16,
    },
    iconContainer: {
        width: 70,
        height: 70,
        borderRadius: 35,
        justifyContent: 'center',
        alignItems: 'center',
    },
    title: {
        fontSize: 20,
        fontWeight: '900',
        textAlign: 'center',
        marginBottom: 12,
        letterSpacing: -0.5,
    },
    message: {
        fontSize: 15,
        fontWeight: '500',
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: 24,
    },
    footer: {
        flexDirection: 'row',
        width: '100%',
        gap: 12,
        justifyContent: 'center',
    },
    button: {
        paddingVertical: 14,
        paddingHorizontal: 20,
        borderRadius: 14,
        justifyContent: 'center',
        alignItems: 'center',
        minWidth: 100,
    },
    buttonText: {
        fontSize: 16,
        fontWeight: '700',
    }
});
