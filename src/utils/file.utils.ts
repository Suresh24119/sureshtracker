/**
 * Safely determines the MIME type of a file based on its URI or extension.
 * Defaults to 'image/jpeg' if detection fails, which is safer than undefined or 'image/tmp'.
 * 
 * @param uri The file URI
 * @returns A valid MIME type string
 */
export const getMimeType = (uri: string): string => {
    if (!uri) return 'image/jpeg';

    const extension = uri.split('.').pop()?.toLowerCase();

    switch (extension) {
        case 'jpg':
        case 'jpeg':
            return 'image/jpeg';
        case 'png':
            return 'image/png';
        case 'heic':
            return 'image/heic';
        case 'webp':
            return 'image/webp';
        default:
            // Fallback for when URI doesn't have an extension or it's unknown
            // Most camera captures on mobile are JPEGs
            return 'image/jpeg';
    }
};

/**
 * Extracts the filename from a URI safely.
 * 
 * @param uri The file URI
 * @returns A clean filename string
 */
export const getFilename = (uri: string): string => {
    if (!uri) return `file-${Date.now()}.jpg`;

    let name = uri.split('/').pop();
    if (!name) return `file-${Date.now()}.jpg`;

    // Ensure it has a valid extension
    const hasValidExt = /\.(jpg|jpeg|png|webp|heic)$/i.test(name);
    if (!hasValidExt) {
        name += '.jpg';
    }

    return name;
};
