// utils/imageCompression.ts
import imageCompression from "browser-image-compression";

export interface CompressionOptions {
  maxSizeMB: number;
  maxWidthOrHeight: number;
  useWebWorker: boolean;
  fileType?: string;
}

export const defaultCompressionOptions: CompressionOptions = {
  maxSizeMB: 1, // Maximum file size in MB after compression
  maxWidthOrHeight: 1920, // Maximum width or height in pixels
  useWebWorker: true, // Use web worker for better performance
  fileType: "image/webp", // Convert to WebP for better compression (optional)
};

export async function compressImage(
  file: File,
  options: Partial<CompressionOptions> = {}
): Promise<File> {
  try {
    const compressionOptions = { ...defaultCompressionOptions, ...options };

    console.log("Original file:", {
      name: file.name,
      size: `${(file.size / 1024 / 1024).toFixed(2)} MB`,
      type: file.type,
    });

    const compressedFile = await imageCompression(file, compressionOptions);

    console.log("Compressed file:", {
      name: compressedFile.name,
      size: `${(compressedFile.size / 1024 / 1024).toFixed(2)} MB`,
      type: compressedFile.type,
      reduction: `${((1 - compressedFile.size / file.size) * 100).toFixed(1)}% reduction`,
    });

    return compressedFile;
  } catch (error) {
    console.error("Error compressing image:", error);
    throw new Error("Failed to compress image");
  }
}

export async function compressMultipleImages(
  files: File[],
  options: Partial<CompressionOptions> = {}
): Promise<File[]> {
  try {
    const compressionPromises = files.map((file) =>
      compressImage(file, options)
    );
    return await Promise.all(compressionPromises);
  } catch (error) {
    console.error("Error compressing multiple images:", error);
    throw error;
  }
}

// Utility to check if file needs compression
export function needsCompression(file: File, maxSizeMB: number = 1): boolean {
  return file.size > maxSizeMB * 1024 * 1024;
}
