
import React from 'react';
import FileCard from './FileCard';
import FolderCard from './FolderCard';
import { UploadedFile, FileType, FilterOptions, Folder } from '../types';
import Button from './common/Button';

interface FileHistoryProps {
  files: UploadedFile[];
  folders: Folder[];
  currentFolderId: string | null;
  currentView: 'my-drive' | 'trash'; // New prop
  filterOptions: FilterOptions;
  onFilterChange: (options: FilterOptions) => void;
  onViewFile: (file: UploadedFile) => void;
  onEditFile: (file: UploadedFile) => void;
  onMoveFileToTrash: (id: string) => void; // Renamed from onDeleteFile
  onRestoreFile: (id: string) => void; // New prop
  onPermanentDeleteFile: (id: string) => void; // New prop
  onUpdateFileNotes: (id: string, newNotes: string) => void;
  onOpenFolder: (id: string | null) => void;
  onRenameFolder: (folder: Folder) => void;
  onDeleteFolder: (id: string) => void;
  onEmptyTrash: () => void; // New prop
}

const FileHistory: React.FC<FileHistoryProps> = ({
  files,
  folders,
  currentFolderId,
  currentView,
  filterOptions,
  onViewFile,
  onEditFile,
  onMoveFileToTrash,
  onRestoreFile,
  onPermanentDeleteFile,
  onUpdateFileNotes,
  onOpenFolder,
  onRenameFolder,
  onDeleteFolder,
  onEmptyTrash,
}) => {
  const isTrashView = currentView === 'trash';

  // Filter items based on currentView
  const displayedContents = isTrashView
    ? files.filter(file => file.isTrashed) // Only trashed files in trash view
    : [
        ...folders.filter(folder => folder.parentId === currentFolderId), // Folders in current folder
        ...files.filter(file => !file.isTrashed && file.parentId === currentFolderId), // Non-trashed files in current folder
      ];

  const sortedAndFilteredContents = displayedContents
    .filter((item) => {
      const name = (item as UploadedFile).name || (item as Folder).name;
      const notes = (item as UploadedFile).notes || '';
      const originalName = (item as UploadedFile).originalName || '';

      if (filterOptions.query) {
        const queryLower = filterOptions.query.toLowerCase();
        return (
          name.toLowerCase().includes(queryLower) ||
          notes.toLowerCase().includes(queryLower) ||
          originalName.toLowerCase().includes(queryLower)
        );
      }
      return true;
    })
    .filter((item) => {
      if ('type' in item && filterOptions.fileType !== 'ALL') {
        return item.type === filterOptions.fileType;
      }
      return true; // Folders always pass type filter
    })
    .filter((item) => {
      if (filterOptions.uploadDate) {
        const itemDate = new Date((item as UploadedFile).uploadDate || (item as Folder).creationDate).toISOString().split('T')[0];
        // If in trash view, filter by deletionDate if available, otherwise by uploadDate/creationDate
        const dateToFilter = isTrashView && 'deletionDate' in item && item.deletionDate
          ? new Date(item.deletionDate).toISOString().split('T')[0]
          : itemDate;
        return dateToFilter === filterOptions.uploadDate;
      }
      return true;
    })
    .sort((a, b) => {
      // Sort folders first, then files (only in My Drive view)
      const isAFolder = 'creationDate' in a;
      const isBFolder = 'creationDate' in b;

      if (!isTrashView) {
        if (isAFolder && !isBFolder) return -1;
        if (!isAFolder && isBFolder) return 1;
      }

      // If in trash view, sort by deletionDate descending (most recent first)
      if (isTrashView && 'deletionDate' in a && 'deletionDate' in b && a.deletionDate && b.deletionDate) {
        return new Date(b.deletionDate).getTime() - new Date(a.deletionDate).getTime();
      }

      // Default sort by name (case-insensitive)
      const nameA = ((a as UploadedFile).name || (a as Folder).name).toLowerCase();
      const nameB = ((b as UploadedFile).name || (b as Folder).name).toLowerCase();
      return nameA.localeCompare(nameB);
    });

  const title = isTrashView ? "Trash" : "Your Files";
  const emptyMessage = isTrashView
    ? (sortedAndFilteredContents.length === 0 && (filterOptions.query || filterOptions.fileType !== 'ALL' || filterOptions.uploadDate))
      ? "No trashed files found matching your criteria."
      : "Trash is empty."
    : (sortedAndFilteredContents.length === 0 && (filterOptions.query || filterOptions.fileType !== 'ALL' || filterOptions.uploadDate))
      ? "No files or folders found matching your criteria in this folder."
      : "This folder is empty. Upload files or create new folders.";

  return (
    <div className="bg-white p-6 rounded-lg shadow-md h-full flex flex-col">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-gray-800">{title}</h2>
        {isTrashView && sortedAndFilteredContents.length > 0 && (
          <Button variant="danger" size="sm" onClick={onEmptyTrash}>
            Empty Trash
          </Button>
        )}
      </div>

      {sortedAndFilteredContents.length === 0 ? (
        <p className="text-center text-gray-500 mt-8">{emptyMessage}</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 flex-grow overflow-y-auto">
          {sortedAndFilteredContents.map((item) => {
            if ('creationDate' in item) { // It's a folder (only in My Drive view)
              return (
                <FolderCard
                  key={item.id}
                  folder={item as Folder}
                  onOpen={onOpenFolder}
                  onRename={onRenameFolder}
                  onDelete={onDeleteFolder}
                />
              );
            } else { // It's a file
              return (
                <FileCard
                  key={item.id}
                  file={item as UploadedFile}
                  onView={onViewFile}
                  onEdit={onEditFile}
                  onDelete={isTrashView ? onPermanentDeleteFile : onMoveFileToTrash} // Conditional delete action
                  onRestore={onRestoreFile} // Always pass, card decides visibility
                  onUpdateFileNotes={onUpdateFileNotes}
                  inTrashView={isTrashView} // New prop for conditional buttons
                />
              );
            }
          })}
        </div>
      )}
    </div>
  );
};

export default FileHistory;
