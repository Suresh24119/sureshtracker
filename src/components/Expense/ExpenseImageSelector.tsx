import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Alert } from 'react-native';
import { Camera, Image as ImageIcon } from 'lucide-react-native';

interface ExpenseImageSelectorProps {
    image: string | null;
    setImage: (uri: string | null) => void;
    onPickImage: (useCamera: boolean) => void;
    colors: any;
}

export const ExpenseImageSelector = ({
    image,
    setImage,
    onPickImage,
    colors
}: ExpenseImageSelectorProps) => {

    const handleImagePress = () => {
        Alert.alert(
            "Select Image",
            "Choose a source for your receipt",
            [
                { text: "Camera", onPress: () => onPickImage(true) },
                { text: "Gallery", onPress: () => onPickImage(false) },
                { text: "Cancel", style: "cancel" }
            ]
        );
    };

    return (
        <View style={styles.fieldGroup}>
            <View style={{ flexDirection: 'row', marginBottom: 4 }}>
                <Text style={[styles.label, { color: colors.text }]}>Receipt Image (Optional)</Text>
                <Text style={{ color: '#e74c3c', fontSize: 12, marginLeft: 2 }}>*</Text>
            </View>

            {image ? (
                <View style={[styles.imageContainer, { backgroundColor: colors.background }]}>
                    <Image
                        key={image}
                        source={{ uri: image }}
                        style={styles.imagePreview}
                        resizeMode="cover"
                    />
                    <View style={styles.imageOverlay}>
                        <TouchableOpacity style={styles.changeImageBtn} onPress={handleImagePress}>
                            <Text style={{ color: '#fff', fontSize: 12, fontWeight: '700' }}>Change</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.removeImage} onPress={() => setImage(null)}>
                            <Text style={{ color: '#fff', fontSize: 12, fontWeight: '700' }}>Remove</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            ) : (
                <TouchableOpacity
                    style={[
                        styles.imageBtn,
                        {
                            backgroundColor: colors.surface,
                            borderColor: colors.primary,
                            borderWidth: 2,
                            borderStyle: 'dashed'
                        }
                    ]}
                    onPress={handleImagePress}
                >
                    <View style={{ flexDirection: 'row', gap: 15 }}>
                        <Camera size={24} color={colors.primary} />
                        <ImageIcon size={24} color={colors.primary} />
                    </View>
                    <Text style={{ color: colors.primary, fontWeight: '700', marginTop: 12 }}>
                        Add Receipt Photo (Camera/Gallery)
                    </Text>
                    <Text style={{ color: colors.textMuted, fontSize: 10, marginTop: 4 }}>
                        Crop for best visibility
                    </Text>
                </TouchableOpacity>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    fieldGroup: { marginBottom: 12 },
    label: {
        marginBottom: 4,
        fontWeight: "800",
        fontSize: 12,
        textTransform: 'uppercase',
        letterSpacing: 0.5
    },
    imageBtn: {
        padding: 15,
        borderRadius: 12,
        alignItems: "center",
        justifyContent: 'center',
    },
    imageContainer: {
        marginBottom: 12,
        position: 'relative'
    },
    imagePreview: {
        width: "100%",
        height: 140,
        borderRadius: 12,
    },
    imageOverlay: {
        position: 'absolute',
        top: 8,
        right: 8,
        flexDirection: 'row',
        gap: 8,
    },
    removeImage: {
        backgroundColor: 'rgba(231, 76, 60, 0.9)',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 8,
    },
    changeImageBtn: {
        backgroundColor: 'rgba(0, 184, 148, 0.9)',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 8,
    },
});
