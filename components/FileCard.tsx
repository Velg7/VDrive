
import React, { useState } from 'react';
import { UploadedFile, FileType } from '../types';
import Button from './common/Button';
import { generateTextSummary } from '../services/geminiService';

interface FileCardProps {
  file: UploadedFile;
  onView: (file: UploadedFile) => void;
  onEdit: (file: UploadedFile) => void;
  onDelete: (id: string) => void; // This will now mean 'move to trash' or 'permanent delete'
  onRestore: (id: string) => void; // New prop for restoring from trash
  onUpdateFileNotes: (id: string, newNotes: string) => void;
  inTrashView?: boolean; // New prop to indicate if the card is in trash view
}

const FileCard: React.FC<FileCardProps> = ({ file, onView, onEdit, onDelete, onRestore, onUpdateFileNotes, inTrashView }) => {
  const [summarizing, setSummarizing] = useState(false);
  const [showSummaryMessage, setShowSummaryMessage] = useState(false);

  const getFileIcon = (fileType: FileType) => {
    switch (fileType) {
      case FileType.IMAGE:
        return <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>;
      case FileType.VIDEO:
        return <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>;
      case FileType.AUDIO:
        return <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c-3.111 0-5 .667-5 2s1.889 2 5 2 5-.667 5-2-1.889-2-5-2zm0 0V6m0 6v6m12-3V3" /></svg>;
      case FileType.TEXT:
        return <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>;
      case FileType.PDF:
        return <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-red-600" viewBox="0 0 24 24" fill="currentColor"><path d="M19.98 10.74l-4.99-4.99c-.19-.19-.45-.29-.71-.29h-2.26c-1.1 0-2 .9-2 2v.25H6c-1.1 0-2 .9-2 2V20c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V11.45c0-.26-.11-.52-.3-.71zM15 10V7.5l3.5 3.5H15zm3 10H6V9c0-.55.45-1 1-1h6V6c0-.55.45-1 1-1h2c.28 0 .5.22.5.5V10c0 .55-.45 1-1 1z"/></svg>;
      default:
        return <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>;
    }
  };

  const getFilePreview = (file: UploadedFile) => {
    switch (file.type) {
      case FileType.IMAGE:
        return <img src={file.base64Content} alt="File preview" className="w-full h-full object-cover" />;
      case FileType.VIDEO:
        return <video src={file.base64Content} className="w-full h-full object-cover" />;
      case FileType.AUDIO:
        return (
          <div className="flex items-center justify-center h-full bg-gray-100">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c-3.111 0-5 .667-5 2s1.889 2 5 2 5-.667 5-2-1.889-2-5-2zm0 0V6m0 6v6m12-3V3" /></svg>
          </div>
        );
      case FileType.TEXT:
        return (
          <div className="flex items-center justify-center h-full bg-gray-100">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
          </div>
        );
      case FileType.PDF:
        return (
          <div className="flex items-center justify-center h-full bg-gray-100">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-red-600" viewBox="0 0 24 24" fill="currentColor"><path d="M19.98 10.74l-4.99-4.99c-.19-.19-.45-.29-.71-.29h-2.26c-1.1 0-2 .9-2 2v.25H6c-1.1 0-2 .9-2 2V20c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V11.45c0-.26-.11-.52-.3-.71zM15 10V7.5l3.5 3.5H15zm3 10H6V9c0-.55.45-1 1-1h6V6c0-.55.45-1 1-1h2c.28 0 .5.22.5.5V10c0 .55-.45 1-1 1z"/></svg>
          </div>
        );
      default:
        return (
          <div className="flex items-center justify-center h-full bg-gray-100">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
          </div>
        );
    }
  };

  const handleSummarize = async () => {
    if (file.type !== FileType.TEXT) return;

    setSummarizing(true);
    let textContent = '';
    try {
      if (file.base64Content.startsWith('data:')) {
        const base64Data = file.base64Content.split(',')[1];
        textContent = atob(base64Data);
      } else {
        textContent = file.base64Content; // Fallback, though base64Content should be Data URL
      }
    } catch (e) {
      console.error("Error decoding base64 content for summarization:", e);
      textContent = "Could not decode file content.";
    }

    const summary = await generateTextSummary(textContent);
    onUpdateFileNotes(file.id, file.notes ? `${file.notes}\n\nSummary:\n${summary}` : `Summary:\n${summary}`);
    setSummarizing(false);
    setShowSummaryMessage(true);
    setTimeout(() => setShowSummaryMessage(false), 3000); // Hide message after 3 seconds
  };

  const formattedDate = new Date(file.uploadDate).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const displayDate = inTrashView && file.deletionDate
    ? `Deleted: ${new Date(file.deletionDate).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}`
    : `Uploaded: ${formattedDate}`;

  return (
    <div className="bg-white rounded-lg shadow-sm hover:shadow-lg hover:scale-103 transition-all duration-200 p-3 border border-gray-200">
      <div className="flex items-center mb-3">
        <div className="flex-shrink-0 mr-2">
          {getFileIcon(file.type)}
        </div>
        <h3 className="text-base font-semibold text-gray-800 break-words flex-grow">
          {file.name}
        </h3>
      </div>

      <div className="relative w-full h-28 bg-gray-100 rounded-md overflow-hidden mb-3 border border-gray-200 flex items-center justify-center text-gray-500">
        {getFilePreview(file)}
      </div>

      <p className="text-xs text-gray-600 mb-1"><span className="font-medium">Type:</span> {file.type.toLowerCase()}</p>
      <p className="text-xs text-gray-600 mb-1"><span className="font-medium">Size:</span> {(file.size / 1024).toFixed(2)} KB</p>
      <p className="text-xs text-gray-600 mb-2"><span className="font-medium">{displayDate}</span></p>
      {file.notes && (
        <div className="bg-gray-50 p-1.5 rounded-md text-xs text-gray-700 max-h-16 overflow-y-auto mt-2 break-words border border-gray-100">
          <p className="font-medium">Notes:</p>
          <p>{file.notes}</p>
        </div>
      )}

      <div className="mt-3 flex flex-wrap gap-1 justify-end">
        {!inTrashView && file.type === FileType.TEXT && (
          <Button
            variant="secondary"
            size="sm"
            onClick={handleSummarize}
            loading={summarizing}
            disabled={summarizing}
            className="text-xs px-2 py-1 bg-gray-200 hover:bg-gray-300 text-gray-800"
          >
            {summarizing ? 'Summarizing...' : 'Summarize'}
          </Button>
        )}
        <Button variant="secondary" size="sm" onClick={() => onView(file)} className="text-xs px-2 py-1 bg-gray-200 hover:bg-gray-300 text-gray-800">
          View
        </Button>
        {/* Download Button */}
        <a href={file.base64Content} download={file.originalName} className="inline-flex">
          <Button variant="secondary" size="sm" className="text-xs px-2 py-1 bg-gray-200 hover:bg-gray-300 text-gray-800">
            Download
          </Button>
        </a>
        {!inTrashView && (
          <Button variant="secondary" size="sm" onClick={() => onEdit(file)} className="text-xs px-2 py-1 bg-gray-200 hover:bg-gray-300 text-gray-800">
            Edit
          </Button>
        )}
        {inTrashView ? (
          <>
            <Button variant="secondary" size="sm" onClick={() => onRestore(file.id)} className="text-xs px-2 py-1 bg-green-500 hover:bg-green-600 text-white">
              Restore
            </Button>
            <Button variant="danger" size="sm" onClick={() => onDelete(file.id)} className="text-xs px-2 py-1">
              Delete Permanently
            </Button>
          </>
        ) : (
          <Button variant="danger" size="sm" onClick={() => onDelete(file.id)} className="text-xs px-2 py-1">
            Delete
          </Button>
        )}
      </div>
      {showSummaryMessage && (
        <p className="text-green-600 text-xs mt-1 text-right">Summary added to notes!</p>
      )}
    </div>
  );
};

export default FileCard;