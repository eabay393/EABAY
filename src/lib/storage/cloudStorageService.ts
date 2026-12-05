// Google Cloud Storage Client Service for EABAY Super App
import { storage } from '../firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { getAuthHeaders } from '../authHeaders';

export interface UploadResult {
  success: boolean;
  url: string;
  filename: string;
  sizeBytes: number;
  provider: 'GCS' | 'FIREBASE_STORAGE' | 'LOCAL';
  error?: string;
}

export class CloudStorageService {
  /**
   * Upload file to Google Cloud Storage via secure backend proxy or Firebase Storage
   */
  public async uploadFile(
    file: File | Blob, 
    customFilename?: string, 
    folder: 'menu_items' | 'profiles' | 'receipts' | 'giveaway' | 'general' = 'general'
  ): Promise<UploadResult> {
    const filename = customFilename || (file instanceof File ? file.name : `upload_${Date.now()}.png`);
    
    // 1. Try Firebase Storage directly if configured
    try {
      if (storage) {
        const storageRef = ref(storage, `${folder}/${Date.now()}_${filename}`);
        const snapshot = await uploadBytes(storageRef, file);
        const downloadUrl = await getDownloadURL(snapshot.ref);
        return {
          success: true,
          url: downloadUrl,
          filename,
          sizeBytes: file.size,
          provider: 'FIREBASE_STORAGE'
        };
      }
    } catch (fbErr) {
      console.warn('Firebase Storage upload notice, falling back to server-side Google Cloud Storage handler:', fbErr);
    }

    // 2. Convert to Base64 and upload via backend GCS API
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = async () => {
        try {
          const base64Data = reader.result as string;
          const mimeType = file.type || 'image/jpeg';

          const headers = await getAuthHeaders();
          const res = await fetch('/api/storage/upload', {
            method: 'POST',
            headers,
            body: JSON.stringify({
              filename,
              base64Data,
              mimeType,
              folder
            })
          });

          const data = await res.json();
          if (data.success && data.publicUrl) {
            resolve({
              success: true,
              url: data.publicUrl,
              filename,
              sizeBytes: file.size,
              provider: 'GCS'
            });
          } else {
            // Local data URL fallback
            resolve({
              success: true,
              url: base64Data,
              filename,
              sizeBytes: file.size,
              provider: 'LOCAL'
            });
          }
        } catch (err: any) {
          resolve({
            success: false,
            url: '',
            filename,
            sizeBytes: file.size,
            provider: 'LOCAL',
            error: err?.message || 'Upload failed'
          });
        }
      };
      reader.onerror = () => {
        resolve({
          success: false,
          url: '',
          filename,
          sizeBytes: file.size,
          provider: 'LOCAL',
          error: 'File reading failed'
        });
      };
      reader.readAsDataURL(file);
    });
  }
}

export const cloudStorageService = new CloudStorageService();
