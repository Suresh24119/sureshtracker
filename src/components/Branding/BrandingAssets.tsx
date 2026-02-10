import React from 'react';
import { Image, View } from 'react-native';
import Svg, { Text } from 'react-native-svg';

export const AppIcon = ({ size = 100 }: { size?: number }) => {
    return (
        <Image
            source={require('../../../assets/icon.png')}
            style={{ width: size, height: size, borderRadius: size * 0.2 }}
        />
    );
};

export const LogoHorizontal = ({ size = 200, isDark = false }: { size?: number, isDark?: boolean }) => {
    const textColor = isDark ? '#FFFFFF' : '#1E40AF';
    const secondaryTextColor = isDark ? '#94A3B8' : '#64748B';
    const accentColor = '#10B981';

    return (
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Image
                source={require('../../../assets/icon.png')}
                style={{ width: size * 0.3, height: size * 0.3, marginRight: 15, borderRadius: size * 0.05 }}
                resizeMode="contain"
            />
            <View>
                <Svg width={size * 0.7} height={size * 0.3} viewBox="0 0 200 60">
                    {/* Text Part */}
                    <Text
                        x="0"
                        y="35"
                        fill={textColor}
                        fontSize="32"
                        fontWeight="900"
                        fontFamily="System"
                    >
                        SaaS
                    </Text>
                    <Text
                        x="85"
                        y="35"
                        fill={secondaryTextColor}
                        fontSize="32"
                        fontWeight="300"
                        fontFamily="System"
                    >
                        Tracker
                    </Text>

                    {/* Tagline */}
                    <Text
                        x="0"
                        y="55"
                        fill={accentColor}
                        fontSize="10"
                        fontWeight="700"
                        letterSpacing="3"
                        fontFamily="System"
                    >
                        ENTERPRISE EDITION
                    </Text>
                </Svg>
            </View>
        </View>
    );
};
