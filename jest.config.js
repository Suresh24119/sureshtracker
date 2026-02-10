module.exports = {
    preset: 'jest-expo',
    transformIgnorePatterns: [
        'node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|@expo-google-fonts/.*|react-navigation|@react-navigation/.*|@unimodules/.*|unimodules|sentry-expo|native-base|react-native-svg)'
    ],
    setupFiles: ['./test-setup.js'],
    // setupFilesAfterEnv: ['@testing-library/react-native/extend-expect'], // Removed causing error
    moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node']
};
