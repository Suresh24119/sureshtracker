import React from 'react';
import { View, Modal, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { X } from 'lucide-react-native';

interface AttendanceImageModalProps {
    visible: boolean;
    imageUri: string | null;
    onClose: () => void;
}

export const AttendanceImageModal = ({ visible, imageUri, onClose }: AttendanceImageModalProps) => {
    return (
        <Modal visible={visible} transparent={true} animationType="fade" onRequestClose={onClose}>
            <View style={[styles.modalOverlay, { backgroundColor: 'rgba(0,0,0,0.9)' }]}>
                <TouchableOpacity style={styles.closeModalBtn} onPress={onClose}>
                    <X size={24} color="#fff" />
                </TouchableOpacity>
                {!!imageUri && (
                    <Image
                        source={{ uri: imageUri }}
                        style={styles.fullImage}
                        resizeMode="contain"
                        onError={(e) => console.log("Image Load Error:", e.nativeEvent.error)}
                    />
                )}
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    fullImage: {
        width: '90%',
        height: '80%',
        borderRadius: 12,
    },
    closeModalBtn: {
        position: 'absolute',
        top: 40,
        right: 20,
        zIndex: 10,
        padding: 10,
    },
});
