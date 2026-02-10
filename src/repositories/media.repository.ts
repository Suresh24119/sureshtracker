import * as ImagePicker from 'expo-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { compressImage } from '../utils/image.utils';
import { getMimeType, getFilename } from '../utils/file.utils';
import { startBackgroundTracking, stopBackgroundTracking, isBackgroundTrackingActive } from '../services/location.service';

/**
 * MediaRepository
 * Centralizes the robust media capture flow, including tracking suspension/resumption,
 * image compression, and Android restart recovery.
 */
class MediaRepository {
    private readonly TRACKING_SUSPEND_KEY = 'media_was_tracking';

    /**
     * Captures an image (Camera or Library) with automated tracking management.
     * @param mode 'camera' | 'library'
     * @param options ImagePicker options
     */
    async captureImage(
        mode: 'camera' | 'library',
        options: ImagePicker.ImagePickerOptions = { quality: 0.1, allowsEditing: false }
    ): Promise<string | null> {
        // 1. Suspend tracking if active
        const wasTracking = await isBackgroundTrackingActive();
        if (wasTracking) {
            console.log('🛑 [MediaRepo] Suspending tracking for capture');
            await AsyncStorage.setItem(this.TRACKING_SUSPEND_KEY, 'true');
            await stopBackgroundTracking();
        }

        try {
            const result = mode === 'camera'
                ? await ImagePicker.launchCameraAsync(options)
                : await ImagePicker.launchImageLibraryAsync(options);

            if (result.canceled) {
                await this.resumeTrackingIfSuspended();
                return null;
            }

            // 2. Process and Compress
            const uri = result.assets[0].uri;
            const compressed = await compressImage(uri);

            // 3. Resume tracking (if not expecting a crash - but for safe flow we resume here if it didn't crash)
            await this.resumeTrackingIfSuspended();
            return compressed;
        } catch (error) {
            console.error('❌ [MediaRepo] Capture Error:', error);
            await this.resumeTrackingIfSuspended();
            return null;
        }
    }

    /**
     * Handles Android Pending Result (Recovery after app restart)
     */
    async handlePendingResult(): Promise<string | null> {
        try {
            const pending = await ImagePicker.getPendingResultAsync();
            if (pending && Array.isArray(pending) && pending.length > 0 && !pending[0].canceled) {
                console.log('🖼️ [MediaRepo] Found pending image (array)');
                return await compressImage(pending[0].assets[0].uri);
            } else if (pending && !Array.isArray(pending) && !(pending as any).canceled && (pending as any).assets) {
                console.log('🖼️ [MediaRepo] Found pending image (object)');
                return await compressImage((pending as any).assets[0].uri);
            }
            return null;
        } catch (error) {
            console.error('❌ [MediaRepo] Pending recovery error:', error);
            return null;
        }
    }

    /**
     * Resumes tracking if it was suspended for a media operation
     */
    async resumeTrackingIfSuspended() {
        const wasTracking = await AsyncStorage.getItem(this.TRACKING_SUSPEND_KEY);
        if (wasTracking === 'true') {
            console.log('🔄 [MediaRepo] Resuming tracking...');
            await AsyncStorage.removeItem(this.TRACKING_SUSPEND_KEY);
            // Delay slightly to ensure native modules are ready
            setTimeout(() => {
                startBackgroundTracking(true).catch(e => console.log('Resume error:', e));
            }, 1200);
        }
    }

    /**
     * Prepares FormData with standardized image formatting
     */
    prepareFormData(uri: string | null | undefined, fieldName: string, fields: Record<string, any> = {}): FormData {
        const formData = new FormData();

        // Add other fields
        Object.keys(fields).forEach(key => {
            if (fields[key] !== undefined && fields[key] !== null) {
                formData.append(key, String(fields[key]));
            }
        });

        // Add Image if provided
        if (uri) {
            formData.append(fieldName, {
                uri,
                name: getFilename(uri),
                type: getMimeType(uri),
            } as any);
        }

        return formData;
    }
}

export const mediaRepository = new MediaRepository();
export default mediaRepository;
