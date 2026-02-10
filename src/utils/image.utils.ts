import { BASE_URL } from '../constants/config';
import * as ImageManipulator from 'expo-image-manipulator';

/**
 * Constructs the full URL for an image path.
 * Handles various edge cases like backslashes, missing leading slashes, and absolute URLs.
 * 
 * @param path The relative path or full URL of the image
 * @returns The fully qualified URL or null if path is invalid
 */
export const getFullUrl = (path?: string | null): string | null => {
    if (!path) return null;

    // If it's already a full URL (http/https), return it as is
    if (path.startsWith('http')) return path;

    // Normalize slashes: replace backslashes with forward slashes
    // This fixes issues where Windows paths are stored in the DB
    let cleanPath = path.replace(/\\/g, '/');

    // Ensure the path starts with a slash
    if (!cleanPath.startsWith('/')) {
        cleanPath = `/${cleanPath}`;
    }

    return `${BASE_URL}${cleanPath}`;
};

/**
 * Resizes and compresses an image to prevent OOM errors.
 */
export const compressImage = async (uri: string): Promise<string> => {
    try {
        // 🔥 Add a small sleep to let the system 'breathe' after camera activity
        // This prevents immediate memory spike conflicts in Expo Go
        await new Promise(resolve => setTimeout(resolve, 500));

        console.log('🖼️ [ImageUtils] Aggressively compressing image:', uri.substring(0, 50) + '...');
        const result = await ImageManipulator.manipulateAsync(
            uri,
            [{ resize: { width: 500 } }], // Reduced to 500px for even better stability
            { compress: 0.4, format: ImageManipulator.SaveFormat.JPEG } // 0.4 quality
        );
        console.log('✅ [ImageUtils] Compression success:', result.uri.substring(0, 50) + '...');
        return result.uri;
    } catch (e) {
        console.error('❌ [ImageUtils] Compression failed:', e);
        return uri; // Fallback to original
    }
};
