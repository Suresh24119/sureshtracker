import React, { useState, useEffect, useMemo } from 'react';
import {
    StyleSheet,
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    Image,
    Switch,
    Dimensions,
    Platform,
    ActivityIndicator,
    Pressable
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import dayjs from "dayjs";
import {
    CircleDollarSign,
    CheckCircle,
    MapPin,
    Navigation,
    TrendingUp,
    Store,
    ShoppingCart,
    Calendar as CalendarIcon,
    ChevronLeft,
    ChevronRight,
    ArrowRight,
    Receipt,
    MoreVertical,
    LogOut,

    ShieldCheck,
    Info,
    Home,
    Clock,
    ArrowUpRight,
    Wallet,
    Calendar,
    Bell,
    Wifi,
    WifiOff,
    Menu
} from 'lucide-react-native';
import MapView, { Marker, PROVIDER_DEFAULT } from 'react-native-maps';
import { Colors, Gradients } from '../../src/constants/colors';
import { useTheme } from '../../src/context/ThemeContext';
import { useAuthStore } from '../../src/store/auth.store';
import { useBackgroundTask } from '../../src/hooks/useBackgroundTask';
import { useLiveLocation } from '../../src/hooks/useLiveLocation';
import { NeuralStatusLine } from '../../src/components/UI/NeuralStatusLine';
import { BASE_URL } from '../../src/constants/config';
import { getGreeting, formatDate } from '../../src/utils/date.utils';

import { useQuery } from '@tanstack/react-query';
import api from '../../src/services/api.service';
import expenseService, { Expense } from "../../src/services/expense.service";
import attendanceService from '../../src/services/attendance.service';
import statsService from '../../src/services/stats.service';
import { ENDPOINTS } from '../../src/constants/api';
import { OverflowMenu } from '../../src/components/Navigation/OverflowMenu';
import { getFullUrl } from '../../src/utils/image.utils';
import * as ImagePicker from 'expo-image-picker';


const { width } = Dimensions.get('window');

const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
];


export default function HomeScreen() {
    const router = useRouter();
    const { colors, isDark } = useTheme();
    const { user, token } = useAuthStore();
    const { isTracking, toggleTracking } = useBackgroundTask();
    const { location: liveLocation } = useLiveLocation();

    // Stats Filtering State
    const [menuVisible, setMenuVisible] = useState(false);
    const now = new Date();
    const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1); // 1-12
    const [selectedYear, setSelectedYear] = useState(now.getFullYear());    // Fetch Recent Expenses
    const { data: expenses = [], isLoading: expensesLoading } = useQuery({
        queryKey: ['recent-expenses'],
        enabled: !!token,
        queryFn: async () => {
            const data = await expenseService.fetchExpenses();
            return data.slice(0, 3); // Get latest 3
        }
    });

    // Fetch Daily/Monthly Stats
    const { data: statsData, isLoading: statsLoading } = useQuery({
        queryKey: ['dailyStats', selectedMonth, selectedYear],
        enabled: !!token,
        queryFn: () => statsService.getDailyStats(selectedMonth, selectedYear)
    });

    // Fetch Monthly Attendance Overview
    const { data: attendanceOverview, isLoading: attendanceLoading } = useQuery({
        queryKey: ['attendanceOverview', selectedMonth, selectedYear],
        enabled: !!token,
        queryFn: () => attendanceService.getAttendanceOverview(selectedMonth, selectedYear)
    });

    const performance = {
        allowance: statsData?.allowance || 10000,
        totalSpent: statsData?.totalSpent || 0,
        remainingBalance: statsData?.remainingBalance ?? ((statsData?.allowance || 10000) - (statsData?.totalSpent || 0)),
        monthlySpent: statsData?.monthlySpent || 0,
    };

    // Map API attendance list to Calendar Days
    const calendarDays = useMemo(() => {
        if (!attendanceOverview?.attendance_list) {
            // Fallback: Generate empty calendar if no data
            const year = selectedYear;
            const month = selectedMonth - 1;
            const lastDay = new Date(year, month + 1, 0).getDate();
            const days = [];
            for (let i = 1; i <= lastDay; i++) {
                const dateObj = new Date(year, month, i);
                const weekday = dateObj.toLocaleDateString('en-US', { weekday: 'narrow' });
                days.push({ day: i, weekday, status: 'upcoming', isToday: false });
            }
            return days;
        }

        const currentYear = now.getFullYear();
        const currentMonth = now.getMonth() + 1;
        const currentDate = now.getDate();

        return attendanceOverview.attendance_list.map((item: any) => {
            const dateObj = new Date(item.date);
            const d = dateObj.getDate();
            const m = dateObj.getMonth() + 1;
            const y = dateObj.getFullYear();

            const isToday = d === currentDate && m === currentMonth && y === currentYear;

            // Map backend status to UI status
            // Backend: "present", "absent", "in progress"
            // UI: "completed", "absent", "active", "upcoming"
            let uiStatus = 'upcoming';
            if (item.status === 'present') uiStatus = 'completed';
            else if (item.status === 'absent') uiStatus = 'absent';
            else if (item.status === 'in progress') uiStatus = 'active';

            return {
                day: d,
                weekday: item.day?.charAt(0) || 'D',
                status: uiStatus,
                isToday
            };
        }).sort((a: any, b: any) => a.day - b.day);
    }, [attendanceOverview, selectedMonth, selectedYear]);

    const changeYear = (delta: number) => setSelectedYear(prev => prev + delta);

    // 📸 Request Camera and Gallery Permissions on mount (refined UX)
    useEffect(() => {
        const askPermissions = async () => {
            const { requestCameraPermission, requestGalleryPermission } = require('../../src/utils/permissions');
            console.log('📸 [Home] Requesting Camera & Gallery permissions...');
            await requestCameraPermission();
            await requestGalleryPermission();
        };

        const timer = setTimeout(askPermissions, 1500); // 1.5s delay for smooth transition
        return () => clearTimeout(timer);
    }, []);




    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <NeuralStatusLine isActive={isTracking} />
            <SafeAreaView style={styles.safeArea} edges={['top']}>
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    {/* Header */}
                    <View style={styles.header}>
                        <View style={styles.userSection}>
                            <TouchableOpacity
                                onPress={() => setMenuVisible(true)}
                                style={[styles.menuBtnSmall, { borderColor: colors.border }]}
                            >
                                <Menu size={24} color={colors.text} />
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.avatarWrapper, { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 }]}
                                onPress={() => router.push('')}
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

                    {/* Period Selector (Month & Year) */}
                    <View style={styles.periodSelector}>
                        <View style={styles.yearRow}>
                            <TouchableOpacity onPress={() => changeYear(-1)}>
                                <ChevronLeft size={20} color={colors.primary} />
                            </TouchableOpacity>
                            <Text style={[styles.yearText, { color: colors.text }]}>{selectedYear}</Text>
                            <TouchableOpacity onPress={() => changeYear(1)}>
                                <ChevronRight size={20} color={colors.primary} />
                            </TouchableOpacity>
                        </View>

                        <ScrollView
                            horizontal
                            showsHorizontalScrollIndicator={false}
                            contentContainerStyle={styles.monthScroll}
                        >
                            {MONTHS.map((m, i) => (
                                <TouchableOpacity
                                    key={m}
                                    onPress={() => setSelectedMonth(i + 1)}
                                    style={[
                                        styles.monthChip,
                                        { borderColor: colors.border },
                                        selectedMonth === i + 1 && { backgroundColor: colors.primary, borderColor: colors.primary }
                                    ]}
                                >
                                    <Text style={[
                                        styles.monthChipText,
                                        { color: colors.textMuted },
                                        selectedMonth === i + 1 && { color: '#fff' }
                                    ]}>
                                        {m.substring(0, 3)}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>

                    <TouchableOpacity
                        style={[styles.sectionHeader, { marginBottom: 8 }]}
                        onPress={() => router.push('/(tabs)/attendance')}
                        activeOpacity={0.7}
                    >
                        <View>
                            <Text style={[styles.sectionTitle, { color: colors.text }]}>
                                Attendance Overview
                            </Text>
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            {attendanceLoading && <ActivityIndicator size="small" color={colors.primary} style={{ marginRight: 8 }} />}
                            <ChevronRight size={18} color={colors.primary} />
                        </View>
                    </TouchableOpacity>
                    <View style={[styles.attendanceCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                        <View style={styles.attendanceGrid}>
                            {calendarDays.map((d, i) => (
                                <View key={i} style={styles.dayContainer}>
                                    <Text style={[styles.dayNameText, { color: colors.textMuted }]}>{d.weekday}</Text>
                                    <View style={[
                                        styles.dayDot,
                                        d.status === 'completed' && { backgroundColor: '#34C759' }, // Vivid Green
                                        d.status === 'active' && { backgroundColor: '#FFFFFF', borderWidth: 1.5, borderColor: colors.primary, elevation: 2, shadowColor: colors.primary, shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.2, shadowRadius: 2 },
                                        d.status === 'absent' && { backgroundColor: '#FF3B30' }, // Vivid Red
                                        d.status === 'upcoming' && { backgroundColor: colors.border + '40' },
                                        d.isToday && { borderWidth: 2, borderColor: colors.primary }
                                    ]}>
                                        <Text style={[
                                            styles.dayText,
                                            d.status === 'active' ? { color: colors.primary } :
                                                d.status === 'upcoming' ? { color: colors.textMuted } : { color: '#fff' },
                                            d.isToday && { fontWeight: '900' }
                                        ]}>
                                            {d.day}
                                        </Text>
                                    </View>
                                </View>
                            ))}
                        </View>
                        <View style={styles.attendanceLegend}>
                            <LegendItem color="#34C759" label="Done" colors={colors} />
                            <LegendItem color="#FFFFFF" label="In-Progress" colors={colors} border primaryBorder />
                            <LegendItem color="#FF3B30" label="Absent" colors={colors} />
                            <LegendItem color={colors.border + '40'} label="Future" colors={colors} />
                        </View>
                    </View>

                    {/* Performance */}
                    <View style={styles.sectionHeader}>
                        <Text style={[styles.sectionTitle, { color: colors.text }]}>Performance Overview</Text>
                        {statsLoading && <ActivityIndicator size="small" color={colors.primary} style={{ marginLeft: 10 }} />}
                    </View>

                    {/* Allowance & Balance Cards */}
                    <View style={styles.allowanceRow}>
                        <View style={[styles.balanceCard, { backgroundColor: colors.primary, borderColor: colors.primary, width: '100%', flex: 0 }]}>
                            <Text style={styles.balanceLabel}>Amount Left</Text>
                            <Text style={styles.balanceValue}>₹{performance.remainingBalance.toLocaleString()}</Text>
                            <View style={styles.allowanceFooter}>
                                <Text style={styles.allowanceInfo}>₹{performance.allowance.toLocaleString()} - ₹{performance.totalSpent.toLocaleString()} = ₹{performance.remainingBalance.toLocaleString()}</Text>
                            </View>
                        </View>
                    </View>



                </ScrollView>
            </SafeAreaView>

            <OverflowMenu visible={menuVisible} onClose={() => setMenuVisible(false)} />
        </View>
    );
}

const LegendItem = ({ color, label, colors, border, primaryBorder }: any) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', marginRight: 12 }}>
        <View style={[
            styles.legendDot,
            { backgroundColor: color },
            border && { borderWidth: 1, borderColor: primaryBorder ? colors.primary : colors.border }
        ]} />
        <Text style={{ fontSize: 9, color: colors.textMuted, fontWeight: '800', textTransform: 'uppercase' }}>{label}</Text>
    </View>
);

/* ---------- Styles ---------- */

const styles = StyleSheet.create({
    container: { flex: 1 },
    safeArea: { flex: 1 },
    scrollContent: { paddingBottom: 100 },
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
    headerRightBranding: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    brandingTextCol: {
        alignItems: 'flex-end',
    },
    companyName: {
        fontSize: 10,
        fontWeight: '900',
        letterSpacing: 0.5,
    },
    companySubName: {
        fontSize: 10,
        fontWeight: '900',
        marginTop: -4,
    },
    brandingLogoIcon: {
        width: 32,
        height: 32,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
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
    },
    menuBtn: {
        width: 40,
        height: 40,
        borderRadius: 12,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    greeting: { fontSize: 11, fontWeight: '600' },
    name: { fontSize: 14, fontWeight: '800' },
    periodSelector: {
        paddingHorizontal: 20,
        marginBottom: 10,
    },
    yearRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 8,
        backgroundColor: 'rgba(0,0,0,0.03)',
        padding: 10,
        borderRadius: 12,
    },
    yearText: {
        fontSize: 16,
        fontWeight: '900',
        letterSpacing: 1,
    },
    monthScroll: {
        paddingRight: 20,
    },
    monthChip: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 10,
        borderWidth: 1,
        marginRight: 8,
    },
    monthChipText: {
        fontSize: 11,
        fontWeight: '700',
    },
    trackingCard: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginHorizontal: 20,
        padding: 12,
        borderRadius: 16,
        borderWidth: 1,
        marginBottom: 10,
    },
    trackingLeft: { flexDirection: 'row', alignItems: 'center' },
    dot: { width: 6, height: 6, borderRadius: 3, marginRight: 12 },
    trackingTitle: { fontSize: 13, fontWeight: '800' },
    trackingSub: { fontSize: 10, marginTop: 1 },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        marginBottom: 10
    },
    viewAll: {
        fontSize: 10,
        fontWeight: '800',
        flexDirection: 'row',
        alignItems: 'center',
    },
    activityCard: {
        marginHorizontal: 20,
        borderRadius: 16,
        borderWidth: 1,
        marginBottom: 10,
        overflow: 'hidden'
    },
    activityItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
    },
    activityIcon: {
        width: 30,
        height: 30,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 12,
    },
    activityInfo: {
        flex: 1,
    },
    activityDesc: {
        fontSize: 12,
        fontWeight: '600',
    },
    activityTime: {
        fontSize: 10,
        fontWeight: '500',
        marginTop: 1,
    },
    emptyActivity: {
        textAlign: 'center',
        padding: 15,
        fontWeight: '600',
        fontSize: 11
    },
    sectionTitle: { fontSize: 14, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 0.5 },
    dateSubtitle: { fontSize: 10, fontWeight: '600', marginTop: 2 },
    attendanceCard: {
        marginHorizontal: 20,
        padding: 12,
        borderRadius: 16,
        borderWidth: 1,
        marginBottom: 10,
    },
    attendanceGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'flex-start',
        gap: 8,
    },
    dayContainer: {
        alignItems: 'center',
        width: (width - 80) / 7,
        marginBottom: 6,
    },
    allowanceRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginHorizontal: 20,
        marginBottom: 10,
    },
    balanceCard: {
        flex: 0.58,
        padding: 12,
        borderRadius: 16,
        elevation: 2,
    },
    balanceLabel: {
        color: 'rgba(255,255,255,0.8)',
        fontSize: 9,
        fontWeight: '800',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginBottom: 6,
    },
    balanceValue: {
        color: '#fff',
        fontSize: 20,
        fontWeight: '900',
        marginBottom: 8,
    },
    allowanceFooter: {
        borderTopWidth: 1,
        borderTopColor: 'rgba(255,255,255,0.15)',
        paddingTop: 6,
    },
    allowanceInfo: {
        color: '#fff',
        fontSize: 8,
        fontWeight: '600',
    },
    spentCard: {
        flex: 0.38,
        padding: 12,
        borderRadius: 16,
        borderWidth: 1,
        justifyContent: 'center',
    },
    spentHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 2,
    },
    spentValue: {
        fontSize: 16,
        fontWeight: '900',
    },
    spentSubtitle: {
        fontSize: 9,
        fontWeight: '700',
        textTransform: 'uppercase',
        marginTop: 1,
    },
    dayDot: {
        width: 24,
        height: 24,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
    },
    dayText: {
        fontSize: 10,
        fontWeight: '900',
    },
    attendanceLegend: {
        flexDirection: 'row',
        marginTop: 10,
        paddingTop: 10,
        borderTopWidth: 1,
        borderTopColor: 'rgba(0,0,0,0.05)',
    },
    legendDot: {
        width: 5,
        height: 5,
        borderRadius: 2,
        marginRight: 6,
    },
    cardLabel: { fontSize: 10, fontWeight: '700' },
    dayNameText: { fontSize: 8, fontWeight: '700', marginBottom: 2 }
});
