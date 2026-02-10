import React from 'react';
import { View, Modal, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { X } from 'lucide-react-native';

interface ExpenseImageModalProps {
    visible: boolean;
    imageUri: string | null;
    onClose: () => void;
}

export const ExpenseImageModal = ({ visible, imageUri, onClose }: ExpenseImageModalProps) => {
    return (
        <Modal
            visible={visible}
            transparent={true}
            animationType="fade"
            onRequestClose={onClose}
        >
            <View style={styles.modalOverlay}>
                <TouchableOpacity
                    style={styles.modalCloseBtn}
                    onPress={onClose}
                >
                    <X size={28} color="#fff" />
                </TouchableOpacity>

                <View style={styles.modalContent}>
                    {!!imageUri && (
                        <Image
                            source={{ uri: imageUri }}
                            style={styles.fullImage}
                            resizeMode="contain"
                        />
                    )}
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.9)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalCloseBtn: {
        position: 'absolute',
        top: 50,
        right: 20,
        zIndex: 10,
        padding: 10,
    },
    modalContent: {
        width: '100%',
        height: '80%',
        justifyContent: 'center',
        alignItems: 'center',
    },
    fullImage: {
        width: '95%',
        height: '100%',
    },
});
