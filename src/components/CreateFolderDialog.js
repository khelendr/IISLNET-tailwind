import React, { useState } from 'react';
import axios from 'axios';

const CreateFolderDialog = ({ open, handleClose }) => {
  const [title, setTitle] = useState('');
  const [name, setName] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [isOrderable, setIsOrderable] = useState(false);

  const handleCreate = async () => {
    try {
      const response = await axios.post('http://localhost:8081/iislnet/api/folders/create', {
        title,
        name,
        isPrivate,
        isOrderable,
      });

      if (response.data.success) {
        alert('Folder created successfully!');
        handleClose();
      } else {
        alert(`Error creating folder: ${response.data.message}`);
      }
    } catch (error) {
      console.error('Error creating folder:', error);
      alert('An error occurred while creating the folder.');
    }
  };

  const handleCloseDialog = () => {
    setTitle('');
    setName('');
    setIsPrivate(false);
    setIsOrderable(false);
    handleClose();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
        {/* Header */}
        <div className="bg-primary text-white px-6 py-4 rounded-t-lg">
          <h2 className="text-lg font-semibold">Create Folder</h2>
        </div>
        
        {/* Content */}
        <div className="p-6 space-y-4">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
              Title *
            </label>
            <input
              type="text"
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="input-field"
              required
              autoFocus
            />
          </div>
          
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
              Name
            </label>
            <input
              type="text"
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field"
            />
          </div>
          
          <div className="space-y-3">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={isPrivate}
                onChange={(e) => setIsPrivate(e.target.checked)}
                className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary focus:ring-2"
              />
              <span className="ml-2 text-sm text-gray-700">Private Folder</span>
            </label>
            
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={isOrderable}
                onChange={(e) => setIsOrderable(e.target.checked)}
                className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary focus:ring-2"
              />
              <span className="ml-2 text-sm text-gray-700">Orderable</span>
            </label>
          </div>
        </div>
        
        {/* Actions */}
        <div className="px-6 py-4 bg-gray-50 rounded-b-lg flex gap-3">
          <button
            onClick={handleCloseDialog}
            className="flex-1 bg-gray-500 hover:bg-gray-600 text-white font-medium py-2 px-4 rounded transition-colors duration-200"
          >
            Cancel
          </button>
          <button
            onClick={handleCreate}
            className="flex-1 bg-primary hover:bg-blue-800 text-white font-medium py-2 px-4 rounded transition-colors duration-200"
          >
            Create
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateFolderDialog; 