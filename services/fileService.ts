
import { UploadedFile, Folder } from '../types';
import { LOCAL_STORAGE_KEY } from '../constants';

export interface AppData {
  files: UploadedFile[];
  folders: Folder[];
}

/**
 * Retrieves all application data (files and folders) from local storage.
 * @returns An AppData object containing arrays of UploadedFile and Folder objects.
 */
export const getAppDataFromLocalStorage = (): AppData => {
  try {
    const data = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (data) {
      const parsedData = JSON.parse(data);
      // Ensure that `files` and `folders` arrays exist, default to empty if not.
      return {
        files: Array.isArray(parsedData.files) ? parsedData.files : [],
        folders: Array.isArray(parsedData.folders) ? parsedData.folders : [],
      };
    }
    return { files: [], folders: [] };
  } catch (error) {
    console.error("Failed to load application data from local storage:", error);
    return { files: [], folders: [] };
  }
};

/**
 * Saves application data (files and folders) to local storage.
 * @param data The AppData object to save.
 */
export const saveAppDataToLocalStorage = (data: AppData): void => {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error("Failed to save application data to local storage:", error);
  }
};
