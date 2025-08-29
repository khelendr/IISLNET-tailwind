import React, { useState, useEffect } from 'react';
import axios from 'axios';

const GrantAccessDialog = ({ open, handleClose }) => {
  const [loading, setLoading] = useState(false);
  const [fetchingUsers, setFetchingUsers] = useState(false);
  const [fetchingFolders, setFetchingFolders] = useState(false);
  const [fetchingAccessibleFolders, setFetchingAccessibleFolders] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [users, setUsers] = useState([]);
  const [folders, setFolders] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedFolders, setSelectedFolders] = useState([]);
  const [showAccessibleFolders, setShowAccessibleFolders] = useState(false);
  const [accessibleFolders, setAccessibleFolders] = useState([]);

  useEffect(() => {
    if (open) {
      setError('');
      setSuccess('');
      setSelectedUser(null);
      setSelectedFolders([]);
      setShowAccessibleFolders(false);
      setAccessibleFolders([]);
      fetchUsers();
      fetchFolders();
    }
  }, [open]);

  const fetchUsers = async () => {
    setFetchingUsers(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:8081/iislnet/api/users', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(response.data);
    } catch (error) {
      console.error('Error fetching users:', error);
      setError('Failed to load users');
    } finally {
      setFetchingUsers(false);
    }
  };

  const fetchFolders = async () => {
    setFetchingFolders(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:8081/iislnet/api/folders', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFolders(response.data);
    } catch (error) {
      console.error('Error fetching folders:', error);
      setError('Failed to load folders');
    } finally {
      setFetchingFolders(false);
    }
  };

  const fetchAccessibleFolders = async (userId) => {
    setFetchingAccessibleFolders(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:8081/iislnet/api/folders/user/${userId}/accessible`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setAccessibleFolders(response.data);
    } catch (error) {
      console.error('Error fetching accessible folders:', error);
      setError('Failed to load accessible folders');
    } finally {
      setFetchingAccessibleFolders(false);
    }
  };

  const handleUserChange = (event, newValue) => {
    setSelectedUser(newValue);
    setSelectedFolders([]);
    if (newValue) {
      fetchAccessibleFolders(newValue.id);
    }
  };

  const handleFolderToggle = (folderId) => {
    setSelectedFolders(prev => 
      prev.includes(folderId) 
        ? prev.filter(id => id !== folderId)
        : [...prev, folderId]
    );
  };

  const handleGrantAccess = async () => {
    if (!selectedUser) {
      setError('Please select a user');
      return;
    }
    if (selectedFolders.length === 0) {
      setError('Please select at least one folder');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('http://localhost:8081/iislnet/api/folders/grant-access', {
        userId: selectedUser.id,
        folderIds: selectedFolders
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        setSuccess('Access granted successfully!');
        setTimeout(() => {
          handleCloseDialog();
        }, 2000);
      } else {
        setError(response.data.message || 'Failed to grant access');
      }
    } catch (error) {
      console.error('Error granting access:', error);
      setError(error.response?.data?.message || 'Failed to grant access');
    } finally {
      setLoading(false);
    }
  };

  const handleCloseDialog = () => {
    setSelectedUser(null);
    setSelectedFolders([]);
    setShowAccessibleFolders(false);
    setAccessibleFolders([]);
    setError('');
    setSuccess('');
    handleClose();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-primary text-white px-6 py-4 rounded-t-lg">
          <h2 className="text-lg font-semibold">Grant Folder Access</h2>
        </div>
        
        {/* Content */}
        <div className="p-6 space-y-6">
          {error && (
            <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded">
              {error}
            </div>
          )}
          
          {success && (
            <div className="p-3 bg-green-100 border border-green-400 text-green-700 rounded">
              {success}
            </div>
          )}
          
          {/* User Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Select User
            </label>
            <select
              value={selectedUser ? selectedUser.id : ''}
              onChange={(e) => {
                const user = users.find(u => u.id === parseInt(e.target.value));
                handleUserChange(e, user);
              }}
              className="input-field"
              disabled={fetchingUsers}
            >
              <option value="">Choose a user</option>
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.username} - {user.name}
                </option>
              ))}
            </select>
            {fetchingUsers && (
              <div className="flex items-center mt-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary mr-2"></div>
                <span className="text-sm text-gray-600">Loading users...</span>
              </div>
            )}
          </div>
          
          {/* Folder Selection */}
          {selectedUser && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-medium text-gray-700">
                  Select Folders to Grant Access
                </h3>
                <button
                  onClick={() => setShowAccessibleFolders(!showAccessibleFolders)}
                  className="text-sm text-blue-600 hover:text-blue-800 transition-colors duration-200"
                >
                  {showAccessibleFolders ? 'Hide' : 'Show'} Current Access
                </button>
              </div>
              
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {folders.map((folder) => (
                  <label key={folder.id} className="flex items-center p-2 hover:bg-gray-50 rounded cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedFolders.includes(folder.id)}
                      onChange={() => handleFolderToggle(folder.id)}
                      className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary focus:ring-2"
                    />
                    <span className="ml-2 text-sm text-gray-700">{folder.name}</span>
                  </label>
                ))}
              </div>
              
              {fetchingFolders && (
                <div className="flex items-center mt-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary mr-2"></div>
                  <span className="text-sm text-gray-600">Loading folders...</span>
                </div>
              )}
            </div>
          )}
          
          {/* Current Access */}
          {showAccessibleFolders && selectedUser && (
            <div>
              <h4 className="text-sm font-medium text-gray-700 mb-2">
                Current Access for {selectedUser.username}
              </h4>
              {fetchingAccessibleFolders ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary mr-2"></div>
                  <span className="text-sm text-gray-600">Loading current access...</span>
                </div>
              ) : accessibleFolders.length > 0 ? (
                <div className="p-3 bg-blue-50 border border-blue-200 rounded">
                  <div className="text-sm text-blue-800">
                    {accessibleFolders.map(folder => folder.name).join(', ')}
                  </div>
                </div>
              ) : (
                <div className="p-3 bg-gray-50 border border-gray-200 rounded">
                  <span className="text-sm text-gray-600">No current access</span>
                </div>
              )}
            </div>
          )}
        </div>
        
        {/* Actions */}
        <div className="px-6 py-4 bg-gray-50 rounded-b-lg flex gap-3">
          <button
            onClick={handleCloseDialog}
            className="flex-1 bg-gray-500 hover:bg-gray-600 text-white font-medium py-2 px-4 rounded transition-colors duration-200"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            onClick={handleGrantAccess}
            disabled={loading || !selectedUser || selectedFolders.length === 0}
            className="flex-1 bg-primary hover:bg-blue-800 text-white font-medium py-2 px-4 rounded transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Granting Access...
              </div>
            ) : (
              'Grant Access'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default GrantAccessDialog; 