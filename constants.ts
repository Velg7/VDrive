
import { FileType } from './types';

export const LOCAL_STORAGE_KEY = 'v_drive_files';

export const ACCEPTED_MIME_TYPES: { [key in FileType]?: string[] } = {
  [FileType.IMAGE]: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
  [FileType.VIDEO]: ['video/mp4', 'video/webm', 'video/ogg'],
  [FileType.AUDIO]: ['audio/mpeg', 'audio/wav', 'audio/ogg'],
  [FileType.TEXT]: ['text/plain', 'application/json', 'text/csv', 'text/html', 'text/xml'],
  [FileType.PDF]: ['application/pdf'],
};

export const ALL_ACCEPTED_FILE_TYPES_STRING = Object.values(ACCEPTED_MIME_TYPES)
  .flatMap(arr => arr)
  .filter(Boolean)
  .join(',');

export const FILE_TYPE_MAPPING: { [key: string]: FileType } = {
  'image/jpeg': FileType.IMAGE,
  'image/png': FileType.IMAGE,
  'image/gif': FileType.IMAGE,
  'image/webp': FileType.IMAGE,
  'video/mp4': FileType.VIDEO,
  'video/webm': FileType.VIDEO,
  'video/ogg': FileType.VIDEO,
  'audio/mpeg': FileType.AUDIO,
  'audio/wav': FileType.AUDIO,
  'audio/ogg': FileType.AUDIO,
  'text/plain': FileType.TEXT,
  'application/json': FileType.TEXT,
  'text/csv': FileType.TEXT,
  'text/html': FileType.TEXT,
  'text/xml': FileType.TEXT,
  'application/pdf': FileType.PDF,
};
