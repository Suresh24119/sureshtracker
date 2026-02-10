import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { ChevronLeft } from 'lucide-react-native';

interface ProfileHeaderProps {
    onBack: () => void;
    colors: any;
}

export const ProfileHeader = ({ onBack, colors }: ProfileHeaderProps) => {
    return (
        <View style={styles.header}>
            <TouchableOpacity onPress={onBack} style={[styles.backBtn, { borderColor: colors.border }]}>
                <ChevronLeft size={24} color={colors.text} />
            </TouchableOpacity>
            <View style={{ flex: 1, alignItems: 'center', marginRight: 44 }}>
                <Text style={[styles.headerTitle, { color: colors.text }]}>Settings & Profile</Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 10,
    },
    backBtn: {
        width: 36,
        height: 36,
        borderRadius: 10,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    headerTitle: { fontSize: 16, fontWeight: '900' },
});
