
import React from 'react';
import { Folder } from '../types';
import Button from './common/Button';

interface FolderCardProps {
  folder: Folder;
  onOpen: (id: string | null) => void;
  onRename: (folder: Folder) => void;
  onDelete: (id: string) => void;
}

const FolderCard: React.FC<FolderCardProps> = ({ folder, onOpen, onRename, onDelete }) => {
  return (
    <div className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200 p-4 border border-gray-200 flex flex-col justify-between items-center text-center">
      <div className="flex-grow flex flex-col items-center justify-center cursor-pointer" onClick={() => onOpen(folder.id)} tabIndex={0} role="button" aria-label={`Open folder ${folder.name}`}>
        <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-yellow-500 mb-2" viewBox="0 0 20 20" fill="currentColor">
          <path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
        </svg>
        <h3 className="text-base font-semibold text-gray-800 break-words mt-2 max-w-full truncate">{folder.name}</h3>
      </div>
      <div className="mt-4 flex flex-wrap gap-1 justify-center">
        <Button variant="secondary" size="sm" onClick={(e) => { e.stopPropagation(); onRename(folder); }} className="text-xs px-2 py-1 bg-gray-200 hover:bg-gray-300 text-gray-800">
          Rename
        </Button>
        <Button variant="danger" size="sm" onClick={(e) => { e.stopPropagation(); onDelete(folder.id); }} className="text-xs px-2 py-1">
          Delete
        </Button>
      </div>
    </div>
  );
};

export default FolderCard;
