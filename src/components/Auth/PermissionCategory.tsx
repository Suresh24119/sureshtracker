import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { MotiView } from 'moti';
import { Info, ArrowRight } from 'lucide-react-native';

interface PermissionCategoryProps {
    icon: any;
    title: string;
    desc: string;
    delay: number;
    status: string | null;
    onAction: () => void;
    colors: any;
}

export const PermissionCategory = ({ icon: Icon, title, desc, delay, status, onAction, colors }: PermissionCategoryProps) => {
    const isGranted = status === 'granted';

    return (
        <MotiView
            from={{ opacity: 0, translateY: 10 }}
            animate={{ opacity: 1, translateY: 0 }}
            transition={{ type: 'timing', delay }}
            style={[styles.categoryCard, { backgroundColor: colors.surface, borderColor: isGranted ? '#00b894' : colors.border }]}
        >
            <View style={styles.categoryHeader}>
                <View style={[styles.categoryIconContainer, { backgroundColor: isGranted ? '#00b89420' : colors.primary + '10' }]}>
                    <Icon size={20} color={isGranted ? '#00b894' : colors.primary} />
                </View>
                <View style={styles.categoryInfo}>
                    <Text style={[styles.categoryTitle, { color: colors.text }]}>{title}</Text>
                    <View style={[styles.statusBadge, { backgroundColor: isGranted ? '#00b89420' : '#ff767520' }]}>
                        <Text style={[styles.statusText, { color: isGranted ? '#00b894' : '#d63031' }]}>
                            {isGranted ? 'Granted' : 'Required'}
                        </Text>
                    </View>
                </View>
                {!isGranted && (
                    <TouchableOpacity style={[styles.actionBtn, { backgroundColor: colors.primary }]} onPress={onAction}>
                        <Text style={styles.actionBtnText}>Enable</Text>
                    </TouchableOpacity>
                )}
            </View>
            <Text style={[styles.categoryDesc, { color: colors.textMuted }]}>{desc}</Text>

            <View style={styles.whySection}>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                    <Info size={12} color={colors.primary} />
                    <Text style={[styles.whyTitle, { color: colors.primary }]}>Why we need this?</Text>
                </View>
                <Text style={[styles.whyText, { color: colors.textMuted }]}>
                    {title === 'Location' ? 'Required to track your attendance and movement during office hours automatically.' :
                        title === 'Camera' ? 'Used to take selfies for daily attendance and capturing images of physical receipts.' :
                            'Needed to upload existing expense invoices or receipt photos from your device gallery.'}
                </Text>

                {title === 'Location' && !isGranted && (
                    <View style={styles.tipBox}>
                        <ArrowRight size={10} color="#e17055" />
                        <Text style={styles.tipText}>Tip: Select "Allow all the time" in settings for continuous tracking.</Text>
                    </View>
                )}
            </View>
        </MotiView>
    );
};

const styles = StyleSheet.create({
    categoryCard: {
        borderRadius: 16,
        padding: 16,
        borderWidth: 1,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    categoryHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    categoryIconContainer: {
        width: 40,
        height: 40,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    categoryInfo: {
        flex: 1,
    },
    categoryTitle: {
        fontSize: 16,
        fontWeight: '900',
        letterSpacing: -0.5,
    },
    statusBadge: {
        alignSelf: 'flex-start',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 6,
        marginTop: 2,
    },
    statusText: {
        fontSize: 9,
        fontWeight: '900',
        textTransform: 'uppercase',
    },
    actionBtn: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
    },
    actionBtnText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '900',
    },
    categoryDesc: {
        fontSize: 12,
        lineHeight: 18,
        marginBottom: 12,
    },
    whySection: {
        borderTopWidth: 1,
        borderTopColor: 'rgba(0,0,0,0.05)',
        paddingTop: 10,
    },
    whyTitle: {
        fontSize: 10,
        fontWeight: '900',
        textTransform: 'uppercase',
        marginLeft: 6,
        letterSpacing: 0.5,
    },
    whyText: {
        fontSize: 11,
        lineHeight: 16,
        fontStyle: 'italic',
    },
    tipBox: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 8,
        backgroundColor: '#e1705510',
        padding: 6,
        borderRadius: 6,
        gap: 4,
    },
    tipText: {
        fontSize: 10,
        fontWeight: '700',
        color: '#e17055',
    }
});
