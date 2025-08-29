import React, { useState, useEffect } from 'react';
import axios from 'axios';

const ChangeUserRoleDialog = ({ open, handleClose }) => {
  const [loading, setLoading] = useState(false);
  const [fetchingUsers, setFetchingUsers] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedRole, setSelectedRole] = useState('');
  const [currentRole, setCurrentRole] = useState('');

  useEffect(() => {
    if (open) {
      setError('');
      setSuccess('');
      setSelectedUser(null);
      setSelectedRole('');
      setCurrentRole('');
      fetchUsers();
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

  const handleUserChange = (event, newValue) => {
    setSelectedUser(newValue);
    setSelectedRole('');
    setCurrentRole('');
    
    if (newValue) {
      console.log('Selected user data:', newValue);
      console.log('User roles:', newValue.roles);
      
      // Determine current role based on roles array
      const roles = newValue.roles || [];
      const roleIds = roles.map(role => role.roleId);
      console.log('Extracted role IDs:', roleIds);
      
      if (roleIds.includes(1)) {
        setCurrentRole('ADMIN');
      } else if (roleIds.includes(2)) {
        setCurrentRole('CLIENT');
      } else {
        setCurrentRole('UNKNOWN');
      }
    }
  };

  const handleRoleChange = (event) => {
    setSelectedRole(event.target.value);
  };

  const handleUpdateRole = async () => {
    if (!selectedUser || !selectedRole) {
      setError('Please select both a user and a role');
      return;
    }

    if (selectedRole === currentRole) {
      setError('Selected role is the same as current role');
      return;
    }

    setUpdating(true);
    setError('');
    setSuccess('');

    try {
      const token = localStorage.getItem('token');
      const userId = selectedUser.id || selectedUser.userId || selectedUser.user_id;
      
      const response = await axios.put(`http://localhost:8081/iislnet/api/users/${userId}/role`, {
        role: selectedRole
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        setSuccess(`Role updated successfully! ${selectedUser.username} is now ${selectedRole}`);
        setCurrentRole(selectedRole);
        setTimeout(() => {
          handleCloseDialog();
        }, 2000);
      } else {
        setError(response.data.message || 'Failed to update role');
      }
    } catch (error) {
      console.error('Error updating role:', error);
      setError(error.response?.data?.message || 'Failed to update role');
    } finally {
      setUpdating(false);
    }
  };

  const handleCloseDialog = () => {
    setSelectedUser(null);
    setSelectedRole('');
    setCurrentRole('');
    setError('');
    setSuccess('');
    handleClose();
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
        {/* Header */}
        <div className="bg-primary text-white px-6 py-4 rounded-t-lg">
          <h2 className="text-lg font-semibold">Change User Role</h2>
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
          
          {/* Current Role Display */}
          {selectedUser && currentRole && (
            <div className="p-3 bg-blue-50 border border-blue-200 rounded">
              <p className="text-sm text-blue-800">
                <span className="font-medium">Current Role:</span> {currentRole}
              </p>
            </div>
          )}
          
          {/* Role Selection */}
          {selectedUser && (
            <div>
              <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-2">
                New Role
              </label>
              <select
                id="role"
                value={selectedRole}
                onChange={handleRoleChange}
                className="input-field"
                disabled={updating}
              >
                <option value="">Select a role</option>
                <option value="CLIENT">CLIENT</option>
                <option value="ADMIN">ADMIN</option>
              </select>
            </div>
          )}
          
          {/* Warning */}
          {selectedUser && selectedRole && selectedRole !== currentRole && (
            <div className="p-3 bg-yellow-50 border border-yellow-200 rounded">
              <p className="text-sm text-yellow-800">
                ⚠️ You are about to change {selectedUser.username}'s role from <strong>{currentRole}</strong> to <strong>{selectedRole}</strong>.
              </p>
            </div>
          )}
        </div>
        
        {/* Actions */}
        <div className="px-6 py-4 bg-gray-50 rounded-b-lg flex gap-3">
          <button
            onClick={handleCloseDialog}
            className="flex-1 bg-gray-500 hover:bg-gray-600 text-white font-medium py-2 px-4 rounded transition-colors duration-200"
            disabled={updating}
          >
            Cancel
          </button>
          <button
            onClick={handleUpdateRole}
            disabled={updating || !selectedUser || !selectedRole || selectedRole === currentRole}
            className="flex-1 bg-primary hover:bg-blue-800 text-white font-medium py-2 px-4 rounded transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {updating ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Updating Role...
              </div>
            ) : (
              'Update Role'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChangeUserRoleDialog; 