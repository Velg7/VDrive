
import React from 'react';
import Modal from './common/Modal';
import { UploadedFile, FileType } from '../types';

interface FileViewerProps {
  file: UploadedFile | null;
  onClose: () => void;
}

const FileViewer: React.FC<FileViewerProps> = ({ file, onClose }) => {
  if (!file) return null;

  const renderFileContent = (file: UploadedFile) => {
    switch (file.type) {
      case FileType.IMAGE:
        return <img src={file.base64Content} alt={file.name} className="max-w-full max-h-full object-contain mx-auto" />;
      case FileType.VIDEO:
        return (
          <video controls src={file.base64Content} className="max-w-full max-h-full mx-auto" autoPlay>
            Your browser does not support the video tag.
          </video>
        );
      case FileType.AUDIO:
        return (
          <div className="flex flex-col items-center justify-center p-8 bg-gray-100 rounded-lg">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-24 w-24 text-purple-600 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c-3.111 0-5 .667-5 2s1.889 2 5 2 5-.667 5-2-1.889-2-5-2zm0 0V6m0 6v6m12-3V3" /></svg>
            <p className="text-lg text-gray-700 mb-4">Playing Audio: {file.name}</p>
            <audio controls src={file.base64Content} className="w-full max-w-lg"></audio>
          </div>
        );
      case FileType.TEXT:
        // Decode base64 content if it's a data URL
        let textContent = '';
        try {
          if (file.base64Content.startsWith('data:')) {
            const base64Data = file.base64Content.split(',')[1];
            textContent = atob(base64Data);
          } else {
            textContent = file.base64Content;
          }
        } catch (e) {
          console.error("Error decoding base64 content:", e);
          textContent = "Error: Could not display text content.";
        }
        return (
          <pre className="whitespace-pre-wrap break-words p-4 bg-gray-50 rounded-md text-sm text-gray-800 h-full overflow-auto border border-gray-200">
            {textContent}
          </pre>
        );
      case FileType.PDF:
        return (
          <iframe
            src={file.base64Content}
            title={file.name}
            className="w-full h-full border-0 bg-gray-50"
            style={{ minHeight: '600px' }} // Ensure iframe has a minimum height
          >
            This browser does not support PDFs. Please download the PDF to view it: <a href={file.base64Content} download={file.name} className="text-blue-600 hover:underline">Download {file.name}</a>
          </iframe>
        );
      default:
        return (
          <div className="flex flex-col items-center justify-center p-8 bg-gray-100 rounded-lg h-full text-gray-700 border border-gray-200">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-24 w-24 text-gray-500 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
            <p className="text-lg font-medium mb-2">Unsupported File Type</p>
            <p className="text-sm">Cannot display preview for {file.mimeType}.</p>
            <a href={file.base64Content} download={file.name} className="mt-4 text-blue-600 hover:underline">
              Download File
            </a>
          </div>
        );
    }
  };

  return (
    <Modal isOpen={true} onClose={onClose} title={file.name} size="full">
      <div className="flex-grow flex items-center justify-center p-2">
        {renderFileContent(file)}
      </div>
    </Modal>
  );
};

export default FileViewer;