import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { ChevronLeft, ShieldCheck, HelpCircle, FileText } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';

interface LinkItem {
    label: string;
    icon: any;
}

interface LegalLinksCardProps {
    onLinkPress: (linkLabel: string) => void;
}

/**
 * Card component displaying legal and support links
 */
export const LegalLinksCard: React.FC<LegalLinksCardProps> = ({ onLinkPress }) => {
    const { colors } = useTheme();

    const links: LinkItem[] = [
        { label: 'Privacy Policy', icon: ShieldCheck },
        { label: 'Terms of Service', icon: FileText },
        { label: 'Help & Support', icon: HelpCircle },
    ];

    return (
        <>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Legal & Support
            </Text>
            <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                {links.map((link, index) => (
                    <TouchableOpacity
                        key={index}
                        style={[
                            styles.linkItem,
                            index < links.length - 1 && {
                                borderBottomWidth: 1,
                                borderBottomColor: colors.background,
                            },
                        ]}
                        onPress={() => onLinkPress(link.label)}
                    >
                        <View style={styles.linkLeft}>
                            <link.icon size={20} color={colors.textMuted} />
                            <Text style={[styles.linkLabel, { color: colors.text }]}>
                                {link.label}
                            </Text>
                        </View>
                        <ChevronLeft
                            size={18}
                            color={colors.textMuted}
                            style={{ transform: [{ rotate: '180deg' }] }}
                        />
                    </TouchableOpacity>
                ))}
            </View>
        </>
    );
};

const styles = StyleSheet.create({
    sectionTitle: {
        fontSize: 14,
        fontWeight: '900',
        marginLeft: 2,
        marginBottom: 12,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    card: {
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
    linkLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    linkLabel: {
        marginLeft: 10,
        fontSize: 13,
        fontWeight: '600',
    },
});
