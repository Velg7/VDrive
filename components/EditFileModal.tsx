
import React, { useState, useEffect } from 'react';
import Modal from './common/Modal';
import Button from './common/Button';
import { EditFileModalProps } from '../types';

const EditFileModal: React.FC<EditFileModalProps> = ({ file, onSave, onClose }) => {
  const [editedName, setEditedName] = useState(file.name);
  const [editedNotes, setEditedNotes] = useState(file.notes);

  // Update state if the file prop changes (e.g., when a different file is selected for editing)
  useEffect(() => {
    setEditedName(file.name);
    setEditedNotes(file.notes);
  }, [file]);

  const handleSave = () => {
    onSave(file.id, editedName, editedNotes);
    onClose();
  };

  return (
    <Modal isOpen={true} onClose={onClose} title={`Edit File: ${file.originalName}`}>
      <form onSubmit={(e) => { e.preventDefault(); handleSave(); }} className="space-y-4">
        <div>
          <label htmlFor="edit-file-name" className="block text-sm font-medium text-gray-700 mb-1">
            File Name
          </label>
          <input
            type="text"
            id="edit-file-name"
            value={editedName}
            onChange={(e) => setEditedName(e.target.value)}
            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white text-gray-900"
            required
          />
        </div>
        <div>
          <label htmlFor="edit-file-notes" className="block text-sm font-medium text-gray-700 mb-1">
            Notes
          </label>
          <textarea
            id="edit-file-notes"
            rows={5}
            value={editedNotes}
            onChange={(e) => setEditedNotes(e.target.value)}
            className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm bg-white text-gray-900"
          ></textarea>
        </div>
        <div className="flex justify-end space-x-3 mt-6">
          <Button variant="secondary" onClick={onClose} type="button" className="bg-gray-200 hover:bg-gray-300 text-gray-800">
            Cancel
          </Button>
          <Button variant="primary" type="submit">
            Save Changes
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default EditFileModal;