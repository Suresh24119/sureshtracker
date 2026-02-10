import React from 'react';
import { StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../src/context/ThemeContext';
import { useCompanyInfo } from '../src/hooks/useCompanyInfo';
import {
    CompanyHeader,
    CompanyCard,
    LegalLinksCard,
    CompanyFooter,
} from '../src/components/CompanyInfo';

/**
 * Company Information Screen
 * Displays company details, contact information, and legal links
 */
export default function CompanyInfoScreen() {
    const { colors } = useTheme();
    const {
        companyData,
        handleWebsitePress,
        handleSupportPress,
        handleLinkPress,
    } = useCompanyInfo();

    return (
        <SafeAreaView
            style={[styles.container, { backgroundColor: colors.background }]}
            edges={['top']}
        >
            <CompanyHeader />

            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <CompanyCard
                    companyData={companyData}
                    onWebsitePress={handleWebsitePress}
                    onSupportPress={handleSupportPress}
                />

                <LegalLinksCard onLinkPress={handleLinkPress} />

                <CompanyFooter />
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingBottom: 40,
        paddingTop: 10,
    },
});

