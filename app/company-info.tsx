import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { ChevronLeft, Building2, Globe, PhoneCall, ShieldCheck, HelpCircle, FileText } from 'lucide-react-native';
import { useTheme } from '../src/context/ThemeContext';

export default function CompanyInfoScreen() {
    const { colors, isDark } = useTheme();
    const router = useRouter();

    const companyData = {
        name: "Ullas India It Solution Pvt Ltd",
        website: "https://www.ullasindia.com/",
        support: "+1-800-TRACKER",
        address: "7th floor, Tech Park, Outer Ring Road, Bangalore - 560103",
        logo: "https://api.dicebear.com/7.x/initials/svg?seed=AS&backgroundColor=6366f1"
    };

    const links = [
        { label: 'Privacy Policy', icon: ShieldCheck },
        { label: 'Terms of Service', icon: FileText },
        { label: 'Help & Support', icon: HelpCircle },
    ];

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['top']}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => router.back()} style={[styles.backBtn, { borderColor: colors.border }]}>
                    <ChevronLeft size={24} color={colors.text} />
                </TouchableOpacity>
                <View style={{ flex: 1, alignItems: 'center', marginRight: 44 }}>
                    <Text style={[styles.headerTitle, { color: colors.text }]}>Company Information</Text>
                    <Text style={{ fontSize: 10, color: colors.textMuted, fontWeight: '700' }}>Corporate Details</Text>
                </View>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
                <View style={[styles.companyCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <View style={styles.companyHeader}>
                        <View style={[styles.logoContainer, { backgroundColor: colors.primary + '20' }]}>
                            <Building2 size={40} color={colors.primary} />
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={[styles.companyName, { color: colors.text }]}>{companyData.name}</Text>
                            <Text style={[styles.companySub, { color: colors.textMuted }]}>Enterprise Workforce Tracking</Text>
                        </View>
                    </View>

                    <View style={[styles.divider, { backgroundColor: colors.background }]} />

                    <TouchableOpacity style={styles.contactItem} onPress={() => Linking.openURL(companyData.website)}>
                        <Globe size={20} color={colors.primary} />
                        <Text style={[styles.contactText, { color: colors.text }]}>{companyData.website}</Text>
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.contactItem} onPress={() => Linking.openURL(`tel:${companyData.support}`)}>
                        <PhoneCall size={20} color={colors.primary} />
                        <Text style={[styles.contactText, { color: colors.text }]}>{companyData.support}</Text>
                    </TouchableOpacity>
                </View>

                <Text style={[styles.sectionTitle, { color: colors.text }]}>Legal & Support</Text>
                <View style={[styles.linksCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    {links.map((link, index) => (
                        <TouchableOpacity
                            key={index}
                            style={[styles.linkItem, index < links.length - 1 && { borderBottomWidth: 1, borderBottomColor: colors.background }]}
                        >
                            <View style={styles.linkLeft}>
                                <link.icon size={20} color={colors.textMuted} />
                                <Text style={[styles.linkLabel, { color: colors.text }]}>{link.label}</Text>
                            </View>
                            <ChevronLeft size={18} color={colors.textMuted} style={{ transform: [{ rotate: '180deg' }] }} />
                        </TouchableOpacity>
                    ))}
                </View>

                <View style={styles.footer}>
                    <Text style={[styles.version, { color: colors.textMuted }]}>Version 1.2.0 (Stable)</Text>
                    <Text style={[styles.copyright, { color: colors.textMuted }]}>© 2026 Antigravity. All rights reserved.</Text>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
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
    scrollContent: { paddingHorizontal: 20, paddingBottom: 40, paddingTop: 10 },
    companyCard: {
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
    companyName: { fontSize: 16, fontWeight: '900' },
    companySub: { fontSize: 11, fontWeight: '700', marginTop: 1 },
    divider: { height: 1, marginVertical: 12 },
    contactItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    contactText: { marginLeft: 10, fontSize: 13, fontWeight: '600' },
    sectionTitle: { fontSize: 14, fontWeight: '900', marginLeft: 2, marginBottom: 12, textTransform: 'uppercase', letterSpacing: 0.5 },
    linksCard: {
        borderRadius: 12,
        borderWidth: 1,
        overflow: 'hidden',
    },
    linkItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 12,
    },
    linkLeft: { flexDirection: 'row', alignItems: 'center' },
    linkLabel: { marginLeft: 10, fontSize: 13, fontWeight: '600' },
    footer: {
        marginTop: 20,
        alignItems: 'center',
    },
    version: { fontSize: 10, fontWeight: '800' },
    copyright: { fontSize: 8, marginTop: 4, fontWeight: '700' },
});
