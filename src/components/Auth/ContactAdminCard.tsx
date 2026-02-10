import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Phone, Mail } from 'lucide-react-native';

interface ContactAdminCardProps {
    colors: any;
    onCall: () => void;
    onEmail: () => void;
}

export const ContactAdminCard = ({ colors, onCall, onEmail }: ContactAdminCardProps) => {
    return (
        <View style={[styles.contactCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <TouchableOpacity style={styles.contactItem} onPress={onCall}>
                <View style={[styles.contactIcon, { backgroundColor: colors.success + '15' }]}>
                    <Phone size={24} color={colors.success} />
                </View>
                <View style={styles.contactInfo}>
                    <Text style={[styles.contactLabel, { color: colors.textMuted }]}>Admin Phone</Text>
                    <Text style={[styles.contactValue, { color: colors.text }]}>+91 98765 43210</Text>
                </View>
            </TouchableOpacity>

            <View style={[styles.divider, { backgroundColor: colors.border }]} />

            <TouchableOpacity style={styles.contactItem} onPress={onEmail}>
                <View style={[styles.contactIcon, { backgroundColor: colors.primary + '15' }]}>
                    <Mail size={24} color={colors.primary} />
                </View>
                <View style={styles.contactInfo}>
                    <Text style={[styles.contactLabel, { color: colors.textMuted }]}>Admin Email</Text>
                    <Text style={[styles.contactValue, { color: colors.text }]}>admin@salestruacker.com</Text>
                </View>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    contactCard: {
        width: '100%',
        borderRadius: 16,
        borderWidth: 1,
        padding: 8,
    },
    contactItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
    },
    contactIcon: {
        width: 48,
        height: 48,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    contactInfo: {
        flex: 1,
    },
    contactLabel: {
        fontSize: 12,
        fontWeight: '600',
        textTransform: 'uppercase',
        marginBottom: 4,
    },
    contactValue: {
        fontSize: 16,
        fontWeight: '700',
    },
    divider: {
        height: 1,
        width: '100%',
    }
});
