import {
  ref,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
} from 'firebase/storage';
import { storage } from './firebase';

/**
 * Upload a single file to Firebase Storage.
 * @param {File} file - The file to upload.
 * @param {string} path - The storage path (e.g., 'products/abc123/image1.jpg').
 * @param {function} onProgress - Optional progress callback (0-100).
 * @returns {Promise<string>} The download URL.
 */
export const uploadFile = (file, path, onProgress) => {
  return new Promise((resolve, reject) => {
    const storageRef = ref(storage, path);
    const uploadTask = uploadBytesResumable(storageRef, file);

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        if (onProgress) onProgress(progress);
      },
      (error) => reject(error),
      async () => {
        const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
        resolve(downloadURL);
      }
    );
  });
};

/**
 * Upload multiple files and return an array of download URLs.
 */
export const uploadMultipleFiles = async (files, basePath, onProgress) => {
  const urls = [];
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const path = `${basePath}/${Date.now()}_${file.name}`;
    const url = await uploadFile(file, path, (progress) => {
      if (onProgress) {
        const overall = ((i / files.length) * 100) + (progress / files.length);
        onProgress(overall);
      }
    });
    urls.push(url);
  }
  return urls;
};

/**
 * Delete a file from Firebase Storage by its URL.
 */
export const deleteFile = async (fileUrl) => {
  try {
    const storageRef = ref(storage, fileUrl);
    await deleteObject(storageRef);
  } catch (error) {
    // File may not exist, ignore
    console.warn('Could not delete file:', error.message);
  }
};
