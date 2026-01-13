import React, { useState, useRef, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import Button from './common/Button';
import { UploadedFile, FileType } from '../types';
import { ALL_ACCEPTED_FILE_TYPES_STRING, FILE_TYPE_MAPPING } from '../constants';

interface FileUploadProps {
  onFileUpload: (file: UploadedFile) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onFileUpload }) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0); // New state for upload progress
  const [isDragActive, setIsDragActive] = useState<boolean>(false); // State for drag-and-drop feedback
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback((file: File) => {
    setSelectedFile(file);
    setFileName(file.name.split('.').slice(0, -1).join('.')); // Pre-fill name without extension
    setNotes('');

    const reader = new FileReader();
    reader.onloadend = () => {
      setFilePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  }, []);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      processFile(file);
    } else {
      resetForm();
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragActive(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    } else {
      resetForm();
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragActive(true);
  };

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragActive(false);
  };

  const getFileType = (mimeType: string): FileType => {
    const type = FILE_TYPE_MAPPING[mimeType];
    return type || FileType.OTHER;
  };

  const handleUpload = async () => {
    if (!selectedFile || !filePreview) return;

    setLoading(true);
    setUploadProgress(0); // Reset progress

    // Simulate upload/processing steps
    await new Promise(resolve => setTimeout(resolve, 200));
    setUploadProgress(20);
    await new Promise(resolve => setTimeout(resolve, 300));
    setUploadProgress(50);
    await new Promise(resolve => setTimeout(resolve, 300));
    setUploadProgress(80);
    await new Promise(resolve => setTimeout(resolve, 200));
    setUploadProgress(100);

    // Add `parentId: null` to satisfy the `UploadedFile` interface.
    // The `App` component will then override this with the actual `currentFolderId`.
    // Add `isTrashed: false` and `deletionDate: null` to conform to `UploadedFile` interface.
    const newFile: UploadedFile = {
      id: uuidv4(),
      name: fileName || selectedFile.name,
      originalName: selectedFile.name,
      type: getFileType(selectedFile.type),
      mimeType: selectedFile.type,
      size: selectedFile.size,
      uploadDate: new Date().toISOString(),
      notes: notes,
      base64Content: filePreview, // Store the Data URL directly
      parentId: null, // Initialize parentId to null
      isTrashed: false, // Newly uploaded files are not trashed
      deletionDate: null, // No deletion date for newly uploaded files
    };

    onFileUpload(newFile);
    resetForm();
    setLoading(false);
    setUploadProgress(0); // Ensure progress resets after completion
  };

  const resetForm = () => {
    setSelectedFile(null);
    setFileName('');
    setNotes('');
    setFilePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setLoading(false); // Also reset loading and progress on cancel
    setUploadProgress(0);
  };

  const renderFilePreview = () => {
    if (!filePreview || !selectedFile) return null;

    const fileType = getFileType(selectedFile.type);

    switch (fileType) {
      case FileType.IMAGE:
        return <img src={filePreview} alt="Preview" className="max-h-48 object-contain rounded-md mx-auto" />;
      case FileType.VIDEO:
        return (
          <video controls src={filePreview} className="max-h-48 object-contain rounded-md mx-auto">
            Your browser does not support the video tag.
          </video>
        );
      case FileType.AUDIO:
        return (
          <audio controls src={filePreview} className="mx-auto">
            Your browser does not support the audio element.
          </audio>
        );
      case FileType.TEXT:
        // For text files, show a snippet or just an icon. The full text is in the viewer.
        return (
          <div className="p-4 bg-gray-50 rounded-md border border-gray-200 text-sm text-gray-700 overflow-hidden max-h-48">
            <p className="font-semibold mb-2">Text File Preview:</p>
            {filePreview.startsWith('data:text/plain;base64,') ? (
              <pre className="whitespace-pre-wrap break-words">{atob(filePreview.split(',')[1]).substring(0, 300)}...</pre>
            ) : (
              <p>Text content available in full view.</p>
            )}
          </div>
        );
      case FileType.PDF:
        return (
          <div className="p-4 bg-gray-50 rounded-md border border-gray-200 text-sm text-gray-700 flex flex-col items-center">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-red-500 mb-2" viewBox="0 0 24 24" fill="currentColor"><path d="M19.98 10.74l-4.99-4.99c-.19-.19-.45-.29-.71-.29h-2.26c-1.1 0-2 .9-2 2v.25H6c-1.1 0-2 .9-2 2V20c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V11.45c0-.26-.11-.52-.3-.71zM15 10V7.5l3.5 3.5H15zm3 10H6V9c0-.55.45-1 1-1h6V6c0-.55.45-1 1-1h2c.28 0 .5.22.5.5V10c0 .55-.45 1-1 1z"/></svg>
            <p>PDF Document</p>
          </div>
        );
      default:
        return (
          <div className="p-4 bg-gray-50 rounded-md border border-gray-200 text-sm text-gray-700">
            <p>No preview available for this file type.</p>
            <p className="text-xs text-gray-500">MIME Type: {selectedFile.type}</p>
          </div>
        );
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md flex flex-col h-full"> {/* h-full to fill modal height */}
      <h2 className="text-2xl font-bold mb-4 text-gray-800">File Details</h2>

      {!selectedFile && (
        <div
          className={`flex-grow flex flex-col items-center justify-center p-6 border-2 ${isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-gray-50'} border-dashed rounded-lg transition-all duration-200 cursor-pointer text-gray-600 hover:border-blue-400 hover:text-blue-500`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          role="button"
          aria-label="Drag and drop file or click to upload"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click(); }}
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
          <p className="text-lg font-semibold mb-2">Drag and drop your file here</p>
          <p className="text-sm">or</p>
          <Button
            variant="secondary"
            className="mt-4 px-6 py-2"
            onClick={(e) => { e.stopPropagation(); fileInputRef.current?.click(); }}
          >
            Browse Files
          </Button>
          <input
            type="file"
            id="file-input"
            ref={fileInputRef}
            onChange={handleFileSelect}
            accept={ALL_ACCEPTED_FILE_TYPES_STRING}
            className="hidden" // Hide the actual file input
            aria-hidden="true"
            tabIndex={-1}
          />
        </div>
      )}

      {selectedFile && (
        <div className="mt-4 p-4 border border-gray-200 rounded-md bg-gray-50 flex-grow flex flex-col">
          <h3 className="text-lg font-semibold mb-3 text-gray-800">File Metadata</h3>
          <div className="flex flex-col md:flex-row md:space-x-4 mb-4">
            <div className="mb-4 md:mb-0 md:w-1/2">
              <label htmlFor="file-name" className="block text-gray-700 text-sm font-bold mb-2">
                File Name:
              </label>
              <input
                type="text"
                id="file-name"
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                className="shadow-sm appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                placeholder="Enter file name"
              />
            </div>
            <div className="md:w-1/2">
              <label htmlFor="file-notes" className="block text-gray-700 text-sm font-bold mb-2">
                Notes:
              </label>
              <textarea
                id="file-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                className="shadow-sm appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                placeholder="Add notes about this file"
              ></textarea>
            </div>
          </div>

          <div className="mt-4 text-center flex-grow flex flex-col justify-center items-center">
            <p className="text-gray-600 text-sm mb-2">Selected: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(2)} KB)</p>
            {renderFilePreview()}
          </div>

          {loading && (
            <div className="mt-4 w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700">
              <div
                className="bg-blue-600 h-2.5 rounded-full transition-all duration-300 ease-out"
                style={{ width: `${uploadProgress}%` }}
                role="progressbar"
                aria-valuenow={uploadProgress}
                aria-valuemin={0}
                aria-valuemax={100}
              ></div>
              <p className="text-sm text-blue-600 text-center mt-1">{uploadProgress}%</p>
            </div>
          )}

          <div className="mt-6 flex justify-end space-x-3">
            <Button variant="secondary" onClick={resetForm} disabled={loading} className="bg-gray-200 hover:bg-gray-300 text-gray-800">
              Cancel
            </Button>
            <Button variant="primary" onClick={handleUpload} disabled={!selectedFile || !fileName || loading} loading={loading}>
              {loading ? 'Uploading...' : 'Upload File'}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default FileUpload;