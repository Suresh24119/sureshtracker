import React from "react";
import {
    View,
    Text,
    TextInput,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    ActivityIndicator
} from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Controller } from "react-hook-form";
import { Picker } from "@react-native-picker/picker";
import dayjs from "dayjs";
import { Calendar } from "lucide-react-native";

// Theme & Context
import { useTheme } from "../../src/context/ThemeContext";

// Hooks
import { useAddExpense, ExpenseFormData } from "../../src/hooks/useAddExpense";

// Components
import { NeuralStatusLine } from "../../src/components/UI/NeuralStatusLine";
import { AddExpenseHeader, ExpenseImageSelector } from "../../src/components/Expense";

const categories = [
    "Travel",
    "Food",
    "Accommodation",
    "Hotel",
    "Client Meeting",
    "Misc"
];

export default function AddExpenseScreen() {
    const router = useRouter();
    const { colors, isDark } = useTheme();

    const {
        control,
        handleSubmit,
        onSubmit,
        errors,
        image,
        setImage,
        pickImage,
        isPending,
        isTracking
    } = useAddExpense();

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <NeuralStatusLine isActive={isTracking} />
            <SafeAreaView style={{ flex: 1 }} edges={['top']}>
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    <AddExpenseHeader
                        onBack={() => router.push('/(tabs)/expense')}
                        colors={colors}
                    />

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

                    <ExpenseImageSelector
                        image={image}
                        setImage={setImage}
                        onPickImage={pickImage}
                        colors={colors}
                    />

                    {/* Submit */}
                    <TouchableOpacity
                        style={[styles.submitBtn, isPending && { backgroundColor: '#b2bec3' }]}
                        onPress={handleSubmit(onSubmit)}
                        disabled={isPending}
                    >
                        {isPending ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.submitText}>Save Expense</Text>
                        )}
                    </TouchableOpacity>
                </ScrollView>
            </SafeAreaView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    scrollContent: { paddingHorizontal: 20, paddingTop: 20, paddingBottom: 100 },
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
