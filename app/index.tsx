import React from 'react';
import { StyleSheet, View, Text, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Colors, Gradients } from '../src/constants/colors';
import { MotiView, MotiText } from 'moti';
import { Rocket } from 'lucide-react-native';
import { Button } from '../src/components/UI/Button';

const { width, height } = Dimensions.get('window');

export default function WelcomeScreen() {
    const router = useRouter();

    return (
        <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
            <LinearGradient
                colors={Gradients.light}
                style={StyleSheet.absoluteFill}
            />

            <View style={styles.content}>
                <MotiView
                    from={{ opacity: 0, scale: 0.5, translateY: -50 }}
                    animate={{ opacity: 1, scale: 1, translateY: 0 }}
                    transition={{ type: 'spring', delay: 300 }}
                    style={styles.logoContainer}
                >
                    <LinearGradient
                        colors={Gradients.primary}
                        style={styles.logoGradient}
                    >
                        <Rocket {...{ size: 60, color: Colors.text } as any} />
                    </LinearGradient>
                </MotiView>

                <MotiText
                    from={{ opacity: 0, translateY: 20 }}
                    animate={{ opacity: 1, translateY: 0 }}
                    transition={{ type: 'timing', duration: 800, delay: 500 }}
                    style={styles.title}
                >
                    Tracker Native
                </MotiText>

                <MotiText
                    from={{ opacity: 0, translateY: 20 }}
                    animate={{ opacity: 1, translateY: 0 }}
                    transition={{ type: 'timing', duration: 800, delay: 700 }}
                    style={styles.subtitle}
                >
                    Experience the next generation of tracking and management with a premium touch.
                </MotiText>

                <MotiView
                    from={{ opacity: 0, translateY: 40 }}
                    animate={{ opacity: 1, translateY: 0 }}
                    transition={{ type: 'timing', duration: 800, delay: 900 }}
                    style={styles.buttonContainer}
                >
                    <Button
                        title="Get Started"
                        onPress={() => router.push('/(auth)/login')}
                    />
                </MotiView>
            </View>

            {/* Decorative Elements */}
            <View style={[styles.circle, { top: -50, left: -50, backgroundColor: Colors.primary, opacity: 0.2 }]} />
            <View style={[styles.circle, { bottom: -100, right: -50, backgroundColor: Colors.secondary, opacity: 0.2, width: 300, height: 300 }]} />
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.background,
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        width: '100%',
        paddingHorizontal: 20,
        alignItems: 'center',
        zIndex: 10,
    },
    logoContainer: {
        marginBottom: 30,
    },
    logoGradient: {
        width: 80,
        height: 80,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.4,
        shadowRadius: 15,
        elevation: 10,
    },
    title: {
        fontSize: 28,
        fontWeight: '900',
        color: Colors.text,
        textAlign: 'center',
        marginBottom: 10,
        letterSpacing: -0.5,
    },
    subtitle: {
        fontSize: 14,
        color: Colors.textMuted,
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: 30,
        paddingHorizontal: 20,
    },
    buttonContainer: {
        width: '100%',
        paddingHorizontal: 20,
    },
    button: {
        width: '100%',
        height: 50,
        borderRadius: 16,
        overflow: 'hidden',
        shadowColor: Colors.primary,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 5,
    },
    gradientButton: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    buttonText: {
        color: Colors.text,
        fontSize: 16,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
    circle: {
        position: 'absolute',
        width: 200,
        height: 200,
        borderRadius: 150,
        zIndex: 0,
    },
});
