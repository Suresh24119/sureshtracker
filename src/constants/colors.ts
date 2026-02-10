// Theme Colors
export const LightColors = {
    background: '#F2F2F7',
    surface: '#FFFFFF',
    primary: '#007AFF',
    secondary: '#5856D6',
    accent: '#FF2D55',
    text: '#000000',
    textMuted: '#8E8E93',
    border: '#C6C6C8',
    success: '#34C759',
    error: '#FF3B30',
    glass: 'rgba(0, 0, 0, 0.05)',
    glassBorder: 'rgba(0, 0, 0, 0.1)',
};

export const DarkColors = {
    background: '#0F0F0F',
    surface: '#1A1A1A',
    primary: '#007AFF',
    secondary: '#5856D6',
    accent: '#FF2D55',
    text: '#FFFFFF',
    textMuted: '#A0A0A0',
    border: '#333333',
    success: '#34C759',
    error: '#FF3B30',
    glass: 'rgba(255, 255, 255, 0.05)',
    glassBorder: 'rgba(255, 255, 255, 0.1)',
};

// Global active theme
export const Colors = LightColors;

export const Gradients = {
    primary: ['#007AFF', '#5856D6'] as const,
    dark: ['#1A1A1A', '#0F0F0F'] as const,
    light: ['#FFFFFF', '#F2F2F7'] as const,
    glass: ['rgba(0, 0, 0, 0.05)', 'rgba(0, 0, 0, 0.02)'] as const,
};
