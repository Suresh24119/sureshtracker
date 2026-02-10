import React from 'react';
import { View, StyleSheet, FlatList, ActivityIndicator, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Theme & Hooks
import { useTheme } from '../../../src/context/ThemeContext';
import { useAttendanceDetail } from '../../../src/hooks/useAttendanceDetail';

// Components
import {
    AttendanceDetailHeader,
    AttendanceSessionCard,
    AttendanceImageModal,
    AttendanceEmptyState,
} from '../../../src/components/Attendance';

/**
 * Attendance Detail Screen
 * Displays detailed attendance sessions for a specific date
 */
export default function AttendanceDetailScreen() {
    const { colors } = useTheme();
    const {
        date,
        sessions,
        loading,
        refreshing,
        onRefresh,
        modalVisible,
        setModalVisible,
        selectedImage,
        handleViewImage
    } = useAttendanceDetail();

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <SafeAreaView edges={['top']} style={{ flex: 1 }}>
                <AttendanceDetailHeader date={date} />

                {loading ? (
                    <View style={styles.centered}>
                        <ActivityIndicator size="large" color={colors.primary} />
                    </View>
                ) : (
                    <FlatList
                        data={sessions}
                        keyExtractor={(item) => item._id}
                        contentContainerStyle={styles.listContent}
                        refreshControl={
                            <RefreshControl
                                refreshing={refreshing}
                                onRefresh={onRefresh}
                                colors={[colors.primary]}
                                tintColor={colors.primary}
                            />
                        }
                        renderItem={({ item, index }) => (
                            <AttendanceSessionCard
                                item={item}
                                index={index}
                                totalSessions={sessions.length}
                                colors={colors}
                                onViewImage={handleViewImage}
                            />
                        )}
                        ListEmptyComponent={<AttendanceEmptyState />}
                    />
                )}
            </SafeAreaView>

            <AttendanceImageModal
                visible={modalVisible}
                imageUri={selectedImage}
                onClose={() => setModalVisible(false)}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    listContent: {
        padding: 16,
    },
});

