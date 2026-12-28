import { del, get, set } from 'idb-keyval';

const PHOTO_PREFIX = 'idb:';
const MAX_DIMENSION = 1600;
const JPEG_QUALITY = 0.82;

export function isIdbPhotoRef(ref: string | null): ref is string {
	return Boolean(ref && ref.startsWith(PHOTO_PREFIX));
}

/**
 * Compresses an uploaded session image client-side via <canvas> to max 1600px
 * longest edge (~150-300 KB) and persists the Blob in IndexedDB keyed by sessionId.
 */
export async function compressAndStorePhoto(sessionId: string, file: File): Promise<string> {
	const compressed = await compressImageFile(file);
	const key = `pacemate:photo:${sessionId}`;
	await set(key, compressed);
	return `${PHOTO_PREFIX}${key}`;
}

export async function loadPhotoObjectUrl(photoRef: string | null): Promise<string | null> {
	if (!photoRef) return null;
	if (!isIdbPhotoRef(photoRef)) {
		return photoRef;
	}
	const key = photoRef.slice(PHOTO_PREFIX.length);
	const blob = await get<Blob>(key);
	if (!blob) return null;
	return URL.createObjectURL(blob);
}

export async function deleteStoredPhoto(photoRef: string | null): Promise<void> {
	if (!isIdbPhotoRef(photoRef)) return;
	const key = photoRef.slice(PHOTO_PREFIX.length);
	await del(key);
}

async function compressImageFile(file: File): Promise<Blob> {
	if (typeof createImageBitmap === 'undefined' || typeof document === 'undefined') {
		return file;
	}

	const bitmap = await createImageBitmap(file);
	const { width, height } = bitmap;
	const scale = Math.min(1, MAX_DIMENSION / Math.max(width, height));
	const targetWidth = Math.max(1, Math.round(width * scale));
	const targetHeight = Math.max(1, Math.round(height * scale));

	const canvas = document.createElement('canvas');
	canvas.width = targetWidth;
	canvas.height = targetHeight;

	const ctx = canvas.getContext('2d');
	if (!ctx) {
		bitmap.close();
		return file;
	}

	ctx.drawImage(bitmap, 0, 0, targetWidth, targetHeight);
	bitmap.close();

	return new Promise<Blob>((resolve) => {
		canvas.toBlob(
			(blob) => {
				resolve(blob ?? file);
			},
			'image/webp',
			JPEG_QUALITY
		);
	});
}
