
import React, { useState, useEffect } from 'react';
import Modal from './common/Modal';
import Button from './common/Button';

interface CreateFolderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (folderName: string) => void; // Used for both create and rename save
  initialName?: string; // For renaming an existing folder
}

const CreateFolderModal: React.FC<CreateFolderModalProps> = ({ isOpen, onClose, onCreate, initialName = '' }) => {
  const [folderName, setFolderName] = useState(initialName);

  useEffect(() => {
    // Reset folderName when modal opens or initialName changes (for rename use case)
    if (isOpen) {
      setFolderName(initialName);
    }
  }, [isOpen, initialName]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (folderName.trim()) {
      onCreate(folderName.trim());
      // No need to reset folderName here, as it's handled by useEffect when modal closes via onClose
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={initialName ? 'Rename Folder' : 'Create New Folder'}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="folder-name" className="block text-sm font-medium text-gray-700 mb-1">
            Folder Name
          </label>
          <input
            type="text"
            id="folder-name"
            value={folderName}
            onChange={(e) => setFolderName(e.target.value)}
            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white text-gray-900"
            placeholder="Enter folder name"
            required
          />
        </div>
        <div className="flex justify-end space-x-3 mt-6">
          <Button variant="secondary" onClick={onClose} type="button" className="bg-gray-200 hover:bg-gray-300 text-gray-800">
            Cancel
          </Button>
          <Button variant="primary" type="submit">
            {initialName ? 'Rename' : 'Create Folder'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default CreateFolderModal;
