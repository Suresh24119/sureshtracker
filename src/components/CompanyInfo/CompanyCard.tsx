import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Building2, Globe, PhoneCall } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';
import { CompanyData } from '../../hooks/useCompanyInfo';

interface CompanyCardProps {
    companyData: CompanyData;
    onWebsitePress: () => void;
    onSupportPress: () => void;
}

/**
 * Card component displaying company information
 */
export const CompanyCard: React.FC<CompanyCardProps> = ({
    companyData,
    onWebsitePress,
    onSupportPress,
}) => {
    const { colors } = useTheme();

    return (
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            {/* Company Header */}
            <View style={styles.companyHeader}>
                <View style={[styles.logoContainer, { backgroundColor: colors.primary + '20' }]}>
                    <Building2 size={40} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={[styles.companyName, { color: colors.text }]}>
                        {companyData.name}
                    </Text>
                    <Text style={[styles.companySub, { color: colors.textMuted }]}>
                        Enterprise Workforce Tracking
                    </Text>
                </View>
            </View>

            <View style={[styles.divider, { backgroundColor: colors.background }]} />

            {/* Contact Items */}
            <TouchableOpacity style={styles.contactItem} onPress={onWebsitePress}>
                <Globe size={20} color={colors.primary} />
                <Text style={[styles.contactText, { color: colors.text }]}>
                    {companyData.website}
                </Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.contactItem} onPress={onSupportPress}>
                <PhoneCall size={20} color={colors.primary} />
                <Text style={[styles.contactText, { color: colors.text }]}>
                    {companyData.support}
                </Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        borderRadius: 12,
        borderWidth: 1,
        padding: 12,
        marginBottom: 12,
        elevation: 1,
    },
    companyHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    logoContainer: {
        width: 44,
        height: 44,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 10,
    },
    companyName: {
        fontSize: 16,
        fontWeight: '900',
    },
    companySub: {
        fontSize: 11,
        fontWeight: '700',
        marginTop: 1,
    },
    divider: {
        height: 1,
        marginVertical: 12,
    },
    contactItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    contactText: {
        marginLeft: 10,
        fontSize: 13,
        fontWeight: '600',
    },
});
