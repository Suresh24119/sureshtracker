import { Linking } from 'react-native';

export interface CompanyData {
    name: string;
    website: string;
    support: string;
    address: string;
    logo: string;
}

export interface LinkItem {
    label: string;
    icon: any;
}

/**
 * Hook to manage company information data and actions
 */
export const useCompanyInfo = () => {
    const companyData: CompanyData = {
        name: "Ullas India It Solution Pvt Ltd",
        website: "https://www.ullasindia.com/",
        support: "+1-800-TRACKER",
        address: "7th floor, Tech Park, Outer Ring Road, Bangalore - 560103",
        logo: "https://api.dicebear.com/7.x/initials/svg?seed=AS&backgroundColor=6366f1"
    };

    const handleWebsitePress = () => {
        Linking.openURL(companyData.website);
    };

    const handleSupportPress = () => {
        Linking.openURL(`tel:${companyData.support}`);
    };

    const handleLinkPress = (linkLabel: string) => {
        // Handle different link types
        console.log(`Opening: ${linkLabel}`);
        // TODO: Navigate to respective screens or open URLs
    };

    return {
        companyData,
        handleWebsitePress,
        handleSupportPress,
        handleLinkPress,
    };
};
