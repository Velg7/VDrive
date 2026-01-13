
export enum FileType {
  TEXT = 'TEXT',
  IMAGE = 'IMAGE',
  VIDEO = 'VIDEO',
  AUDIO = 'AUDIO',
  PDF = 'PDF',
  OTHER = 'OTHER',
}

export interface Folder {
  id: string;
  name: string;
  parentId: string | null; // null for root folders
  creationDate: string; // ISO date string
}

export interface UploadedFile {
  id: string;
  name: string; // User-editable name
  originalName: string; // Original filename from upload
  type: FileType;
  mimeType: string;
  size: number; // in bytes
  uploadDate: string; // ISO date string
  notes: string;
  base64Content: string; // Data URL for preview/viewer
  parentId: string | null; // null for files in the root folder
  isTrashed: boolean; // Indicates if the file is in the trash
  deletionDate: string | null; // Date when the file was moved to trash
}

export interface FilterOptions {
  query: string;
  fileType: FileType | 'ALL';
  uploadDate: string; // ISO date string (YYYY-MM-DD)
}

export interface EditFileModalProps {
  file: UploadedFile;
  onSave: (id: string, newName: string, newNotes: string) => void;
  onClose: () => void;
}
