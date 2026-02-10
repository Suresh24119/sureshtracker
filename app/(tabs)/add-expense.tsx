import React, { useState, useEffect } from "react";
import {
    View,
    Text,
    TextInput,
    StyleSheet,
    TouchableOpacity,
    Image,
    ScrollView,
    Alert,
    Platform,
    ActivityIndicator
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useForm, Controller } from "react-hook-form";
import { Picker } from "@react-native-picker/picker";
import * as ImagePicker from "expo-image-picker";
import dayjs from "dayjs";
import { Calendar, Plus, ChevronLeft, MoreVertical, Camera, Image as ImageIcon } from "lucide-react-native";
import { OverflowMenu } from "../../src/components/Navigation/OverflowMenu";
import { useQueryClient, useMutation } from "@tanstack/react-query";

import expenseService from "../../src/services/expense.service";
import { useTheme } from "../../src/context/ThemeContext";
import { NeuralStatusLine } from "../../src/components/UI/NeuralStatusLine";
import { useBackgroundTask } from "../../src/hooks/useBackgroundTask";
import { getMimeType, getFilename } from "../../src/utils/file.utils";
import { getFullUrl } from "../../src/utils/image.utils";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { mediaRepository } from "../../src/repositories/media.repository";

const EXPENSE_FORM_KEY = 'pending_expense_data';

const categories = [
    "Travel",
    "Food",
    "Accommodation",
    "Hotel",
    "Client Meeting",
    "Misc"
];

interface ExpenseFormData {
    title: string;
    category: string;
    amount: string;
    remarks: string;
    date: Date;
}

export default function AddExpenseScreen() {
    const router = useRouter();
    const queryClient = useQueryClient();
    const { isTracking, toggleTracking } = useBackgroundTask();
    const { colors, isDark } = useTheme();

    const [image, setImage] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [menuVisible, setMenuVisible] = useState(false);
    const [isRestoring, setIsRestoring] = useState(true);

    const { control, handleSubmit, setValue, reset, formState: { errors }, watch } = useForm<ExpenseFormData>({
        defaultValues: {
            title: '',
            date: new Date(),
            category: '',
            amount: '',
            remarks: ''
        }
    });

    useEffect(() => {
        const restoreDraft = async () => {
            try {
                // 1. Restore Form Fields
                const savedData = await AsyncStorage.getItem(EXPENSE_FORM_KEY);
                if (savedData) {
                    const parsed = JSON.parse(savedData);
                    console.log('📦 [Expense] Restoring form draft:', parsed);
                    if (parsed.title) setValue('title', parsed.title);
                    if (parsed.amount) setValue('amount', parsed.amount);
                    if (parsed.category) setValue('category', parsed.category);
                    if (parsed.remarks) setValue('remarks', parsed.remarks);
                    if (parsed.date) setValue('date', new Date(parsed.date));
                }

                // 2. Catch Pending Media (Android Activity Restart)
                const recoveredUri = await mediaRepository.handlePendingResult();
                if (recoveredUri) {
                    console.log('🖼️ [Expense] Recovered image from restart');
                    setImage(recoveredUri);
                }

                // 3. Resume Tracking if it was suspended
                await mediaRepository.resumeTrackingIfSuspended();
            } catch (e) {
                console.error('❌ [Expense] Restore failed:', e);
            } finally {
                setIsRestoring(false);
            }
        };

        restoreDraft();
    }, []);

    // 💾 Persistence Logic: Save form draft as user types
    const allValues = watch();
    useEffect(() => {
        if (isRestoring) return; // Don't save while we are still loading the draft

        const saveDraft = async () => {
            try {
                await AsyncStorage.setItem(EXPENSE_FORM_KEY, JSON.stringify(allValues));
            } catch (e) {
                console.error('❌ [Expense] Save draft failed:', e);
            }
        };

        const timer = setTimeout(saveDraft, 1000); // 1s debounce
        return () => clearTimeout(timer);
    }, [allValues, isRestoring]);

    const pickImage = async (useCamera = false) => {
        const uri = await mediaRepository.captureImage(useCamera ? 'camera' : 'library');
        if (uri) {
            setImage(uri);
        }
    };

    const handleImagePress = () => {
        Alert.alert(
            "Select Image",
            "Choose a source for your receipt",
            [
                { text: "Camera", onPress: () => pickImage(true) },
                { text: "Gallery", onPress: () => pickImage(false) },
                { text: "Cancel", style: "cancel" }
            ]
        );
    };

    const addExpenseMutation = useMutation({
        mutationFn: async (data: ExpenseFormData) => {
            // New signature handles FormData preparation internally
            return await expenseService.addExpense(image, {
                title: data.title,
                category: data.category,
                amount: data.amount,
                remarks: data.remarks || '',
                expenseDate: data.date.toISOString(),
            });
        },
        onSuccess: async () => {
            // Invalidate queries for real-time refresh
            queryClient.invalidateQueries({ queryKey: ['expenses'] });
            queryClient.invalidateQueries({ queryKey: ['dailyStats'] });
            queryClient.invalidateQueries({ queryKey: ['recent-expenses'] });
            queryClient.invalidateQueries({ queryKey: ['dayExpenses'] });

            Alert.alert("Success", "Expense saved successfully!");
            router.push('/(tabs)/expense');
            reset();
            setImage(null);
            // 🧹 Clear draft on success
            await AsyncStorage.removeItem(EXPENSE_FORM_KEY);
        },
        onError: (error) => {
            console.error("Failed to save expense:", error);
            Alert.alert("Error", "Could not save expense. Please try again.");
        }
    });

    const onSubmit = (data: ExpenseFormData) => {
        addExpenseMutation.mutate(data);
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <NeuralStatusLine isActive={isTracking} />
            <SafeAreaView style={{ flex: 1 }} edges={['top']}>
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    <View style={styles.headerRow}>
                        <TouchableOpacity onPress={() => router.push('/(tabs)/expense')} style={styles.backBtn}>
                            <ChevronLeft size={24} color={colors.text} />
                        </TouchableOpacity>
                        <View style={{ flex: 1, alignItems: 'center', marginRight: 44 }}>
                            <Text style={[styles.title, { color: colors.text }]}>Add Expense</Text>
                            <Text style={{ fontSize: 10, color: colors.textMuted, fontWeight: '700' }}>New Transaction</Text>
                        </View>
                    </View>

                    {/* Date at Top */}
                    <View style={[styles.fieldGroup, { backgroundColor: isDark ? colors.surface : '#f1f2f6', padding: 12, borderRadius: 12, marginBottom: 15 }]}>
                        <View style={{ flexDirection: 'row', marginBottom: 4 }}>
                            <Text style={[styles.label, { color: colors.text, marginBottom: 0, fontSize: 12 }]}>Expense Date & Time</Text>
                            <Text style={{ color: '#e74c3c', fontSize: 12, marginLeft: 2 }}>*</Text>
                        </View>
                        <Controller
                            control={control}
                            name="date"
                            render={({ field: { value } }) => (
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <Text style={[styles.dateText, { color: colors.textMuted, fontWeight: '700', fontSize: 14 }]}>
                                        {dayjs(value).format("DD MMMM YYYY, hh:mm A")}
                                    </Text>
                                    <Calendar size={18} color={colors.primary} />
                                </View>
                            )}
                        />
                    </View>

                    <View style={{ height: 1, backgroundColor: colors.border, marginVertical: 15, opacity: 0.3 }} />

                    {/* Expense Name */}
                    <View style={styles.fieldGroup}>
                        <View style={{ flexDirection: 'row', marginBottom: 4 }}>
                            <Text style={[styles.label, { color: colors.text, marginBottom: 0 }]}>Expense Name / Title</Text>
                            <Text style={{ color: '#e74c3c', fontSize: 12, marginLeft: 2 }}>*</Text>
                        </View>
                        <Controller
                            control={control}
                            name="title"
                            rules={{ required: "Expense name is required" }}
                            render={({ field: { onChange, value } }) => (
                                <View>
                                    <TextInput
                                        style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }, errors.title && styles.errorInput]}
                                        placeholder="e.g. Lunch with Client, Fuel"
                                        placeholderTextColor={colors.textMuted}
                                        value={value}
                                        onChangeText={onChange}
                                    />
                                    {errors.title && <Text style={styles.errorText}>{errors.title?.message}</Text>}
                                </View>
                            )}
                        />
                    </View>

                    {/* Category */}
                    <View style={styles.fieldGroup}>
                        <View style={{ flexDirection: 'row', marginBottom: 4 }}>
                            <Text style={[styles.label, { color: colors.text, marginBottom: 0 }]}>Expense Category</Text>
                            <Text style={{ color: '#e74c3c', fontSize: 12, marginLeft: 2 }}>*</Text>
                        </View>
                        <Controller
                            control={control}
                            name="category"
                            rules={{ required: "Category is required" }}
                            render={({ field: { onChange, value } }) => (
                                <View>
                                    <View style={[styles.pickerWrapper, { backgroundColor: colors.surface, borderColor: colors.border }, errors.category && styles.errorInput]}>
                                        <Picker
                                            selectedValue={value}
                                            onValueChange={onChange}
                                            mode="dropdown"
                                            style={{ color: colors.text }}
                                            dropdownIconColor={colors.text}
                                        >
                                            <Picker.Item label="Select Category" value="" color={colors.textMuted} />
                                            {categories.map((cat, index) => (
                                                <Picker.Item key={index} label={cat} value={cat} color={colors.text} />
                                            ))}
                                        </Picker>
                                    </View>
                                    {errors.category && <Text style={styles.errorText}>{errors.category?.message}</Text>}
                                </View>
                            )}
                        />
                    </View>

                    {/* Amount */}
                    <View style={styles.fieldGroup}>
                        <View style={{ flexDirection: 'row', marginBottom: 4 }}>
                            <Text style={[styles.label, { color: colors.text, marginBottom: 0 }]}>Amount</Text>
                            <Text style={{ color: '#e74c3c', fontSize: 12, marginLeft: 2 }}>*</Text>
                        </View>
                        <Controller
                            control={control}
                            name="amount"
                            rules={{
                                required: "Amount is required",
                                pattern: {
                                    value: /^[0-9]+(\.[0-9]{1,2})?$/,
                                    message: "Please enter a valid amount"
                                }
                            }}
                            render={({ field: { onChange, value } }) => (
                                <View>
                                    <TextInput
                                        style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text }, errors.amount && styles.errorInput]}
                                        placeholder="Enter amount (e.g. 500)"
                                        placeholderTextColor={colors.textMuted}
                                        keyboardType="numeric"
                                        value={value}
                                        onChangeText={onChange}
                                    />
                                    {errors.amount && <Text style={styles.errorText}>{errors.amount?.message}</Text>}
                                </View>
                            )}
                        />
                    </View>

                    {/* Remarks */}
                    <View style={styles.fieldGroup}>
                        <View style={{ flexDirection: 'row', marginBottom: 4 }}>
                            <Text style={[styles.label, { color: colors.text, marginBottom: 0 }]}>Remarks (Optional)</Text>
                            <Text style={{ color: '#e74c3c', fontSize: 12, marginLeft: 2 }}>*</Text>
                        </View>
                        <Controller
                            control={control}
                            name="remarks"
                            render={({ field: { onChange, value } }) => (
                                <TextInput
                                    style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text, height: 80, textAlignVertical: 'top' }]}
                                    placeholder="Enter remarks about this expense..."
                                    placeholderTextColor={colors.textMuted}
                                    multiline
                                    numberOfLines={4}
                                    value={value}
                                    onChangeText={onChange}
                                />
                            )}
                        />
                    </View>

                    <View style={{ height: 1, backgroundColor: colors.border, marginVertical: 10, opacity: 0.5 }} />

                    {/* Image Upload at End */}
                    <View style={[styles.fieldGroup, { marginTop: 10, marginBottom: 10 }]}>
                        <View style={{ flexDirection: 'row', marginBottom: 4 }}>
                            <Text style={[styles.label, { color: colors.text, marginBottom: 0 }]}>Receipt Image (Optional)</Text>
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
                                style={[styles.imageBtn, { backgroundColor: colors.surface, borderColor: colors.primary, borderWidth: 2, borderStyle: 'dashed' }]}
                                onPress={handleImagePress}
                            >
                                <View style={{ flexDirection: 'row', gap: 15 }}>
                                    <Camera size={24} color={colors.primary} />
                                    <ImageIcon size={24} color={colors.primary} />
                                </View>
                                <Text style={{ color: colors.primary, fontWeight: '700', marginTop: 12 }}>Add Receipt Photo (Camera/Gallery)</Text>
                                <Text style={{ color: colors.textMuted, fontSize: 10, marginTop: 4 }}>Crop for best visibility</Text>
                            </TouchableOpacity>
                        )}
                    </View>

                    {/* Submit */}
                    <TouchableOpacity
                        style={[styles.submitBtn, addExpenseMutation.isPending && { backgroundColor: '#b2bec3' }]}
                        onPress={handleSubmit(onSubmit)}
                        disabled={addExpenseMutation.isPending}
                    >
                        {addExpenseMutation.isPending ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.submitText}>Save Expense</Text>
                        )}
                    </TouchableOpacity>
                    <OverflowMenu visible={menuVisible} onClose={() => setMenuVisible(false)} />
                </ScrollView>
            </SafeAreaView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    scrollContent: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 100 },
    title: { fontSize: 16, fontWeight: "900", color: '#2d3436' },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
        paddingTop: 8,
        paddingHorizontal: 20,
    },
    menuBtn: {
        width: 36,
        height: 36,
        borderRadius: 10,
        borderWidth: 1,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 10,
    },
    backBtn: {
        marginRight: 10,
    },
    fieldGroup: { marginBottom: 12 },
    label: { marginBottom: 4, fontWeight: "800", fontSize: 12, textTransform: 'uppercase', letterSpacing: 0.5 },
    input: {
        paddingVertical: 12,
        paddingHorizontal: 14,
        borderRadius: 12,
        borderWidth: 1,
        fontSize: 13,
    },
    dateText: { fontSize: 13, fontWeight: '700' },
    errorInput: { borderColor: '#e74c3c' },
    errorText: { color: '#e74c3c', fontSize: 10, marginTop: 2 },
    pickerWrapper: {
        borderWidth: 1,
        borderRadius: 12,
        overflow: 'hidden'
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
    submitBtn: {
        backgroundColor: "#00b894",
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: "center",
        marginTop: 5,
        elevation: 2
    },
    submitText: { color: "#fff", fontWeight: "900", fontSize: 14, textTransform: 'uppercase', letterSpacing: 1 },
});
