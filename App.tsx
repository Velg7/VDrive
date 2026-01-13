
import React, { useState, useEffect, useCallback } from 'react';
import { UploadedFile, FileType, FilterOptions, Folder } from './types';
import FileUpload from './components/FileUpload';
import FileHistory from './components/FileHistory';
import FileViewer from './components/FileViewer';
import EditFileModal from './components/EditFileModal';
import Modal from './components/common/Modal';
import Button from './components/common/Button';
import CreateFolderModal from './components/CreateFolderModal';
import { getAppDataFromLocalStorage, saveAppDataToLocalStorage, AppData } from './services/fileService';
import { v4 as uuidv4 } from 'uuid';

const App: React.FC = () => {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [currentFolderId, setCurrentFolderId] = useState<string | null>(null); // null for root
  const [currentView, setCurrentView] = useState<'my-drive' | 'trash'>('my-drive'); // New state for current view
  const [filterOptions, setFilterOptions] = useState<FilterOptions>({
    query: '',
    fileType: 'ALL',
    uploadDate: '',
  });
  const [selectedFileForViewer, setSelectedFileForViewer] = useState<UploadedFile | null>(null);
  const [editingFile, setEditingFile] = useState<UploadedFile | null>(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState<boolean>(false);
  const [isCreateFolderModalOpen, setIsCreateFolderModalOpen] = useState<boolean>(false);
  const [editingFolder, setEditingFolder] = useState<Folder | null>(null); // For renaming folders

  // Load files and folders from local storage on initial mount
  useEffect(() => {
    const { files, folders } = getAppDataFromLocalStorage();
    setUploadedFiles(files);
    setFolders(folders);
  }, []);

  // Save files and folders to local storage whenever either changes
  useEffect(() => {
    const appData: AppData = { files: uploadedFiles, folders: folders };
    saveAppDataToLocalStorage(appData);
  }, [uploadedFiles, folders]);

  const handleFileUpload = useCallback((newFile: UploadedFile) => {
    setUploadedFiles((prevFiles) => [...prevFiles, { ...newFile, parentId: currentFolderId, isTrashed: false, deletionDate: null }]);
    setIsUploadModalOpen(false);
  }, [currentFolderId]);

  const handleViewFile = useCallback((file: UploadedFile) => {
    setSelectedFileForViewer(file);
  }, []);

  const handleCloseViewer = useCallback(() => {
    setSelectedFileForViewer(null);
  }, []);

  const handleEditFile = useCallback((file: UploadedFile) => {
    setEditingFile(file);
  }, []);

  const handleSaveEditedFile = useCallback((id: string, newName: string, newNotes: string) => {
    setUploadedFiles((prevFiles) =>
      prevFiles.map((file) =>
        file.id === id ? { ...file, name: newName, notes: newNotes } : file
      )
    );
    setEditingFile(null);
  }, []);

  const handleUpdateFileNotes = useCallback((id: string, newNotes: string) => {
    setUploadedFiles((prevFiles) =>
      prevFiles.map((file) =>
        file.id === id ? { ...file, notes: newNotes } : file
      )
    );
  }, []);

  // New: Move file to trash
  const handleMoveFileToTrash = useCallback((id: string) => {
    setUploadedFiles((prevFiles) =>
      prevFiles.map((file) =>
        file.id === id
          ? { ...file, isTrashed: true, deletionDate: new Date().toISOString(), parentId: null }
          : file
      )
    );
  }, []);

  // New: Restore file from trash
  const handleRestoreFile = useCallback((id: string) => {
    setUploadedFiles((prevFiles) =>
      prevFiles.map((file) =>
        file.id === id
          ? { ...file, isTrashed: false, deletionDate: null, parentId: null } // Restored to root for simplicity
          : file
      )
    );
  }, []);

  // New: Permanently delete file from trash
  const handlePermanentDeleteFile = useCallback((id: string) => {
    if (window.confirm('Are you sure you want to permanently delete this file? This action cannot be undone.')) {
      setUploadedFiles((prevFiles) => prevFiles.filter((file) => file.id !== id));
    }
  }, []);

  // New: Empty all files from trash
  const handleEmptyTrash = useCallback(() => {
    if (window.confirm('Are you sure you want to permanently delete ALL items in the Trash? This action cannot be undone.')) {
      setUploadedFiles((prevFiles) => prevFiles.filter((file) => !file.isTrashed));
    }
  }, []);

  const handleFilterChange = useCallback((options: FilterOptions) => {
    setFilterOptions(options);
  }, []);

  const clearFilters = useCallback(() => {
    setFilterOptions({ query: '', fileType: 'ALL', uploadDate: '' });
  }, []);

  // Folder management functions
  const handleOpenFolder = useCallback((folderId: string | null) => {
    setCurrentFolderId(folderId);
    setCurrentView('my-drive'); // Ensure we switch to my-drive view if navigating into a folder
  }, []);

  const handleGoBack = useCallback(() => {
    if (currentFolderId) {
      const currentFolder = folders.find(f => f.id === currentFolderId);
      if (currentFolder) {
        setCurrentFolderId(currentFolder.parentId);
      } else {
        setCurrentFolderId(null);
      }
    }
  }, [currentFolderId, folders]);

  const handleCreateFolder = useCallback((folderName: string) => {
    const newFolder: Folder = {
      id: uuidv4(),
      name: folderName,
      parentId: currentFolderId,
      creationDate: new Date().toISOString(),
    };
    setFolders((prevFolders) => [...prevFolders, newFolder]);
    setIsCreateFolderModalOpen(false);
  }, [currentFolderId]);

  const handleRenameFolder = useCallback((folderToRename: Folder) => {
    setEditingFolder(folderToRename);
    setIsCreateFolderModalOpen(true);
  }, []);

  const handleSaveRenamedFolder = useCallback((newName: string) => {
    if (editingFolder) {
      setFolders((prevFolders) =>
        prevFolders.map((folder) =>
          folder.id === editingFolder.id ? { ...folder, name: newName } : folder
        )
      );
      setEditingFolder(null);
      setIsCreateFolderModalOpen(false);
    }
  }, [editingFolder]);

  const handleDeleteFolder = useCallback((folderId: string) => {
    if (!window.confirm('Are you sure you want to delete this folder? All files and subfolders within it will be moved to Trash.')) {
      return;
    }

    const foldersToDeleteIds: string[] = [folderId];
    let index = 0;
    while (index < foldersToDeleteIds.length) {
      const parent = foldersToDeleteIds[index];
      folders.forEach(f => {
        if (f.parentId === parent && !foldersToDeleteIds.includes(f.id)) {
          foldersToDeleteIds.push(f.id);
        }
      });
      index++;
    }

    // Move files within these folders to trash
    setUploadedFiles(prevFiles =>
      prevFiles.map(file => {
        if (file.parentId && foldersToDeleteIds.includes(file.parentId)) {
          return { ...file, isTrashed: true, deletionDate: new Date().toISOString(), parentId: null };
        }
        return file;
      })
    );

    // Remove folders from state
    setFolders(prevFolders => prevFolders.filter(f => !foldersToDeleteIds.includes(f.id)));

    // Adjust current folder if the deleted folder was active
    if (currentFolderId && foldersToDeleteIds.includes(currentFolderId)) {
      const deletedFolder = folders.find(f => f.id === currentFolderId);
      setCurrentFolderId(deletedFolder ? deletedFolder.parentId : null);
    }
  }, [folders, currentFolderId]);

  // Breadcrumb generation
  const getBreadcrumbs = useCallback(() => {
    const breadcrumbs: { id: string | null; name: string }[] = [{ id: null, name: 'My Drive' }];

    if (currentView === 'trash') {
      breadcrumbs.push({ id: 'trash', name: 'Trash' });
    } else {
      let current = currentFolderId;
      const path: Folder[] = [];

      while (current) {
        const folder = folders.find(f => f.id === current);
        if (folder) {
          path.unshift(folder);
          current = folder.parentId;
        } else {
          break;
        }
      }
      path.forEach(folder => breadcrumbs.push({ id: folder.id, name: folder.name }));
    }
    return breadcrumbs;
  }, [currentFolderId, folders, currentView]);

  const breadcrumbs = getBreadcrumbs();

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white shadow-sm py-4 px-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 flex-shrink-0">
            <h1 className="text-xl font-bold text-gray-900">V-Drive</h1>
          </div>
          <div className="flex-grow flex flex-col md:flex-row gap-4 items-center">
            {/* Breadcrumbs */}
            <nav className="flex items-center text-sm font-medium text-gray-600 w-full md:w-auto overflow-x-auto whitespace-nowrap py-1">
              {breadcrumbs.map((crumb, index) => (
                <React.Fragment key={crumb.id || 'root'}>
                  <button
                    onClick={() => {
                      if (crumb.id === 'trash') {
                        setCurrentView('trash');
                      } else {
                        handleOpenFolder(crumb.id);
                      }
                    }}
                    className={`hover:text-blue-600 ${index === breadcrumbs.length - 1 ? 'text-blue-600 cursor-default' : 'text-gray-600'}`}
                    disabled={index === breadcrumbs.length - 1}
                    aria-current={index === breadcrumbs.length - 1 ? 'page' : undefined}
                  >
                    {crumb.name}
                  </button>
                  {index < breadcrumbs.length - 1 && (
                    <span className="mx-2 text-gray-400">/</span>
                  )}
                </React.Fragment>
              ))}
            </nav>
            {/* Search and Filters */}
            <div className="flex-grow flex flex-col md:flex-row gap-4 items-center w-full md:w-auto">
              <div className="flex-grow w-full md:w-auto">
                <input
                  type="text"
                  id="search-input"
                  className="block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white text-gray-900 placeholder-gray-500"
                  placeholder="Search files and folders..."
                  value={filterOptions.query}
                  onChange={(e) => handleFilterChange({ ...filterOptions, query: e.target.value })}
                />
              </div>
              <div className="flex gap-2 items-center w-full md:w-auto">
                <select
                  id="file-type-filter"
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white text-gray-900"
                  value={filterOptions.fileType}
                  onChange={(e) => handleFilterChange({ ...filterOptions, fileType: e.target.value as FileType | 'ALL' })}
                >
                  <option value="ALL">All Types</option>
                  {Object.values(FileType).map((type) => (
                    <option key={type} value={type}>
                      {type.charAt(0) + type.slice(1).toLowerCase()}
                    </option>
                  ))}
                </select>
                <input
                  type="date"
                  id="upload-date-filter"
                  className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white text-gray-900"
                  value={filterOptions.uploadDate}
                  onChange={(e) => handleFilterChange({ ...filterOptions, uploadDate: e.target.value })}
                />
                {(filterOptions.query || filterOptions.fileType !== 'ALL' || filterOptions.uploadDate) && (
                  <Button variant="secondary" size="sm" onClick={clearFilters} className="flex-shrink-0 bg-gray-200 hover:bg-gray-300 text-gray-800">
                    Clear
                  </Button>
                )}
              </div>
            </div>
          </div>
          {/* User profile icon or settings (placeholder) */}
          <button className="p-2 rounded-full hover:bg-gray-100 text-gray-600 flex-shrink-0">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </button>
        </div>
      </header>

      <main className="flex flex-grow">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r border-gray-200 p-4 flex-shrink-0">
          {currentView === 'my-drive' && (
            <>
              <Button variant="primary" className="w-full mb-3" onClick={() => setIsUploadModalOpen(true)}>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" /></svg>
                Upload New File
              </Button>
              <Button variant="secondary" className="w-full mb-6 text-gray-800" onClick={() => { setEditingFolder(null); setIsCreateFolderModalOpen(true); }}>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" /><path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg>
                New Folder
              </Button>
            </>
          )}

          <nav className="space-y-2">
            {currentView === 'my-drive' && currentFolderId && (
              <Button variant="secondary" onClick={handleGoBack} className="w-full justify-start mb-2 bg-gray-100 hover:bg-gray-200 text-gray-800">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
                Back
              </Button>
            )}
            <a
              href="#"
              onClick={(e) => { e.preventDefault(); setCurrentView('my-drive'); setCurrentFolderId(null); }}
              className={`flex items-center p-2 text-gray-700 rounded-md hover:bg-gray-100 ${currentView === 'my-drive' ? 'bg-gray-100 font-semibold' : ''}`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3 text-blue-500" viewBox="0 0 20 20" fill="currentColor"><path d="M2 5a2 2 0 012-2h7a2 2 0 012 2v4a2 2 0 01-2 2H9l-3 4v-4H4a2 2 0 01-2-2V5z" /></svg>
              My Drive
            </a>
            <a
              href="#"
              onClick={(e) => { e.preventDefault(); setCurrentView('trash'); }}
              className={`flex items-center p-2 text-gray-700 rounded-md hover:bg-gray-100 ${currentView === 'trash' ? 'bg-gray-100 font-semibold' : ''}`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-3 text-gray-500" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
              Trash
            </a>
          </nav>
        </aside>

        {/* Main Content */}
        <div className="flex-grow p-6 bg-gray-100">
          <FileHistory
            files={uploadedFiles}
            folders={folders}
            currentFolderId={currentFolderId}
            currentView={currentView} // Pass current view
            filterOptions={filterOptions}
            onViewFile={handleViewFile}
            onEditFile={handleEditFile}
            onMoveFileToTrash={handleMoveFileToTrash} // Use new function
            onRestoreFile={handleRestoreFile} // New prop
            onPermanentDeleteFile={handlePermanentDeleteFile} // New prop
            onUpdateFileNotes={handleUpdateFileNotes}
            onFilterChange={handleFilterChange}
            onOpenFolder={handleOpenFolder}
            onRenameFolder={handleRenameFolder}
            onDeleteFolder={handleDeleteFolder}
            onEmptyTrash={handleEmptyTrash} // New prop
          />
        </div>
      </main>

      {/* Upload File Modal */}
      <Modal isOpen={isUploadModalOpen} onClose={() => setIsUploadModalOpen(false)} title="Upload New File">
        <FileUpload onFileUpload={handleFileUpload} />
      </Modal>

      {/* Create/Rename Folder Modal */}
      <CreateFolderModal
        isOpen={isCreateFolderModalOpen}
        onClose={() => { setIsCreateFolderModalOpen(false); setEditingFolder(null); }}
        onCreate={editingFolder ? handleSaveRenamedFolder : handleCreateFolder}
        initialName={editingFolder ? editingFolder.name : ''}
      />

      {selectedFileForViewer && (
        <FileViewer file={selectedFileForViewer} onClose={handleCloseViewer} />
      )}

      {editingFile && (
        <EditFileModal
          file={editingFile}
          onSave={handleSaveEditedFile}
          onClose={() => setEditingFile(null)}
        />
      )}
    </div>
  );
};

export default App;
