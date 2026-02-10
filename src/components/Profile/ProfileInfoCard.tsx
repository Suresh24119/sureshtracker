import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface ProfileInfoCardProps {
    infoItems: any[];
    colors: any;
    isDark: boolean;
}

export const ProfileInfoCard = ({ infoItems, colors, isDark }: ProfileInfoCardProps) => {
    return (
        <View style={[styles.infoCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Personal Information</Text>
            {infoItems.map((item, index) => (
                <View
                    key={index}
                    style={[
                        styles.infoItem,
                        index < infoItems.length - 1 && {
                            borderBottomWidth: 1,
                            borderBottomColor: colors.background
                        }
                    ]}
                >
                    <View style={[
                        styles.iconContainer,
                        { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.02)' }
                    ]}>
                        <item.icon size={18} color={colors.primary} />
                    </View>
                    <View style={styles.itemContent}>
                        <Text style={[styles.itemLabel, { color: colors.textMuted }]}>{item.label}</Text>
                        <Text style={[styles.itemValue, { color: colors.text }]}>{item.value}</Text>
                    </View>
                </View>
            ))}
        </View>
    );
};

const styles = StyleSheet.create({
    sectionTitle: {
        fontSize: 13,
        fontWeight: '900',
        marginHorizontal: 15,
        marginTop: 15,
        marginBottom: 10,
        textTransform: 'uppercase',
        opacity: 0.6
    },
    infoCard: {
        borderRadius: 16,
        borderWidth: 1,
        paddingBottom: 10,
        marginBottom: 20,
    },
    infoItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 15,
    },
    iconContainer: {
        width: 36,
        height: 36,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 15,
    },
    itemContent: { flex: 1 },
    itemLabel: {
        fontSize: 10,
        fontWeight: '700',
        marginBottom: 2,
        textTransform: 'uppercase',
        opacity: 0.6
    },
    itemValue: { fontSize: 14, fontWeight: '800' },
});
