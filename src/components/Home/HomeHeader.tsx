import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Menu } from 'lucide-react-native';
import { getGreeting } from '../../utils/date.utils';
import { getFullUrl } from '../../utils/image.utils';

interface HomeHeaderProps {
    user: any;
    colors: any;
    onPressMenu: () => void;
    onPressAvatar: () => void;
}

export const HomeHeader = ({ user, colors, onPressMenu, onPressAvatar }: HomeHeaderProps) => {
    return (
        <View style={styles.header}>
            <View style={styles.userSection}>
                <TouchableOpacity
                    onPress={onPressMenu}
                    style={[styles.menuBtnSmall, { borderColor: colors.border }]}
                >
                    <Menu size={24} color={colors.text} />
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.avatarWrapper, { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 }]}
                    onPress={onPressAvatar}
                >
                    {user?.avatar ? (
                        <Image
                            source={{ uri: getFullUrl(user.avatar) as string }}
                            style={styles.avatarImg}
                        />
                    ) : (
                        <View style={[styles.avatarPlaceholder, { backgroundColor: colors.primary + '10' }]}>
                            <Text style={[styles.avatarText, { color: colors.primary }]}>
                                {user?.name?.charAt(0).toUpperCase() || 'U'}
                            </Text>
                        </View>
                    )}
                </TouchableOpacity>
                <View>
                    <Text style={[styles.greetingText, { color: colors.textMuted }]}>{getGreeting()}</Text>
                    <Text style={[styles.userName, { color: colors.text }]}>{user?.name || 'User'}</Text>
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingTop: 10,
        paddingBottom: 15,
        justifyContent: 'space-between',
    },
    userSection: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    menuBtnSmall: {
        width: 32,
        height: 32,
        borderRadius: 8,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatarWrapper: {
        width: 44,
        height: 44,
        borderRadius: 22,
        marginRight: 12,
        overflow: 'hidden',
    },
    avatarImg: {
        width: '100%',
        height: '100%',
    },
    avatarPlaceholder: {
        width: '100%',
        height: '100%',
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatarText: {
        fontSize: 18,
        fontWeight: '900',
    },
    greetingText: {
        fontSize: 10,
        fontWeight: '600',
        textTransform: 'uppercase',
    },
    userName: {
        fontSize: 13,
        fontWeight: '800',
        marginTop: 1,
    }
});
