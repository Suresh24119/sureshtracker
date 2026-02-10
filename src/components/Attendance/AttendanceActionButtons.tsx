import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { CheckCircle, XCircle } from 'lucide-react-native';

interface AttendanceActionButtonsProps {
    colors: any;
    isSessionActive: boolean;
    btnLoading: boolean;
    onCheckIn: () => void;
    onCheckOut: () => void;
}

export const AttendanceActionButtons = ({
    colors,
    isSessionActive,
    btnLoading,
    onCheckIn,
    onCheckOut
}: AttendanceActionButtonsProps) => {
    return (
        <View style={styles.actionContainer}>
            <TouchableOpacity
                style={[styles.button, { backgroundColor: (isSessionActive || btnLoading) ? colors.border : colors.success }]}
                onPress={onCheckIn}
                disabled={isSessionActive || btnLoading}
            >
                {btnLoading ? <ActivityIndicator color="#fff" /> : (
                    <>
                        <CheckCircle color="#fff" size={20} />
                        <Text style={styles.btnText}>Check In</Text>
                    </>
                )}
            </TouchableOpacity>

            <TouchableOpacity
                style={[styles.button, { backgroundColor: (!isSessionActive || btnLoading) ? colors.border : colors.error }]}
                onPress={onCheckOut}
                disabled={!isSessionActive || btnLoading}
            >
                {btnLoading ? <ActivityIndicator color="#fff" /> : (
                    <>
                        <XCircle color="#fff" size={20} />
                        <Text style={styles.btnText}>Check Out</Text>
                    </>
                )}
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    actionContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    button: {
        flex: 0.48,
        flexDirection: 'row',
        padding: 12,
        borderRadius: 12,
        alignItems: "center",
        justifyContent: 'center',
        elevation: 2,
    },
    btnText: {
        color: "#fff",
        fontSize: 13,
        fontWeight: "800",
        marginLeft: 6
    },
});
