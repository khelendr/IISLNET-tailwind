import React, { useState, useEffect } from 'react';
import axios from 'axios';

const ModifyUserDialog = ({ open, handleClose }) => {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [userData, setUserData] = useState({ username: '', role: '' });
  const [emails, setEmails] = useState(['', '', '', '', '']);
  const [fetchingEmails, setFetchingEmails] = useState(false);
  const [emailErrors, setEmailErrors] = useState(['', '', '', '', '']);
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [fetchingUsers, setFetchingUsers] = useState(false);

  useEffect(() => {
    if (open) {
      setError('');
      setSuccess('');
      setUserData({ username: '', role: '' });
      setEmails(['', '', '', '', '']);
      setEmailErrors(['', '', '', '', '']);
      setSelectedUser(null);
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
      setError('Failed to load users');
    } finally {
      setFetchingUsers(false);
    }
  };

  const fetchUserDetails = async (user) => {
    setLoading(true);
    setError('');
    try {
      console.log('Selected user object:', user);
      
      setUserData({
        username: user.username,
        role: (user.roles && user.roles.some(r => r.roleId === 1)) ? 'ADMIN' : 'CLIENT'
      });
      
      const userId = user.id || user.userId || user.user_id;
      if (!userId) {
        console.error('User ID not found in user object:', user);
        setError('User ID not found. Please try selecting the user again.');
        return;
      }
      
      await fetchUserEmails(userId);
    } catch (error) {
      console.error('Error fetching user details:', error);
      setError('Failed to load user details');
    } finally {
      setLoading(false);
    }
  };

  const fetchUserEmails = async (userId) => {
    setFetchingEmails(true);
    setError('');
    try {
      if (!userId || userId === 'undefined' || userId === 'null') {
        setError('Invalid user ID');
        return;
      }

      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:8081/iislnet/api/users/${userId}/emails`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        const userEmails = response.data.emails || [];
        const newEmails = [...emails];
        userEmails.forEach((email, index) => {
          if (index < 5) {
            newEmails[index] = email.email || '';
          }
        });
        setEmails(newEmails);
      }
    } catch (error) {
      console.error('Error fetching user emails:', error);
      setError('Failed to load user emails');
    } finally {
      setFetchingEmails(false);
    }
  };

  const handleUserChange = (event, newValue) => {
    setSelectedUser(newValue);
    if (newValue) {
      fetchUserDetails(newValue);
    } else {
      setUserData({ username: '', role: '' });
      setEmails(['', '', '', '', '']);
      setEmailErrors(['', '', '', '', '']);
    }
  };

  const handleEmailChange = (index, value) => {
    const newEmails = [...emails];
    newEmails[index] = value;
    setEmails(newEmails);

    const newEmailErrors = [...emailErrors];
    if (value && !isValidEmail(value)) {
      newEmailErrors[index] = 'Invalid email format';
    } else {
      newEmailErrors[index] = '';
    }
    setEmailErrors(newEmailErrors);
  };

  const handleRoleChange = (event) => {
    setUserData(prev => ({ ...prev, role: event.target.value }));
  };

  const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSave = async () => {
    if (!selectedUser) {
      setError('Please select a user');
      return;
    }

    const nonEmptyEmails = emails.filter(email => email.trim() !== '');
    const hasEmailErrors = emailErrors.some(error => error !== '');

    if (hasEmailErrors) {
      setError('Please fix email validation errors');
      return;
    }

    setSaving(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const userId = selectedUser.id || selectedUser.userId || selectedUser.user_id;

      // Update user role
      const roleResponse = await axios.put(`http://localhost:8081/iislnet/api/users/${userId}/role`, {
        role: userData.role
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      // Update user emails
      const emailResponse = await axios.put(`http://localhost:8081/iislnet/api/users/${userId}/emails`, {
        emails: nonEmptyEmails
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (roleResponse.data.success && emailResponse.data.success) {
        setSuccess('User updated successfully!');
        setTimeout(() => {
          handleCloseDialog();
        }, 2000);
      } else {
        setError('Failed to update user');
      }
    } catch (error) {
      console.error('Error updating user:', error);
      setError(error.response?.data?.message || 'Failed to update user');
    } finally {
      setSaving(false);
    }
  };

  const handleCloseDialog = () => {
    setSelectedUser(null);
    setUserData({ username: '', role: '' });
    setEmails(['', '', '', '', '']);
    setEmailErrors(['', '', '', '', '']);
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
          <h2 className="text-lg font-semibold">Modify User</h2>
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
          
          {/* User Details */}
          {selectedUser && (
            <div className="space-y-4">
              {loading ? (
                <div className="flex justify-center py-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                </div>
              ) : (
                <>
                  {/* Username */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Username
                    </label>
                    <input
                      type="text"
                      value={userData.username}
                      className="input-field bg-gray-100 cursor-not-allowed"
                      disabled
                    />
                  </div>
                  
                  {/* Role */}
                  <div>
                    <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">
                      Role
                    </label>
                    <select
                      id="role"
                      value={userData.role}
                      onChange={handleRoleChange}
                      className="input-field"
                      disabled={saving}
                    >
                      <option value="CLIENT">CLIENT</option>
                      <option value="ADMIN">ADMIN</option>
                    </select>
                  </div>
                  
                  {/* Emails */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email Addresses
                    </label>
                    <div className="space-y-3">
                      {emails.map((email, index) => (
                        <div key={index} className="flex gap-2">
                          <input
                            type="email"
                            value={email}
                            onChange={(e) => handleEmailChange(index, e.target.value)}
                            className={`input-field flex-1 ${emailErrors[index] ? 'border-red-500' : ''}`}
                            placeholder={`Email ${index + 1}`}
                            disabled={saving || fetchingEmails}
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const newEmails = [...emails];
                              newEmails[index] = '';
                              setEmails(newEmails);
                              const newEmailErrors = [...emailErrors];
                              newEmailErrors[index] = '';
                              setEmailErrors(newEmailErrors);
                            }}
                            className="px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded transition-colors duration-200"
                            disabled={saving}
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      ))}
                    </div>
                    {fetchingEmails && (
                      <div className="flex items-center mt-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary mr-2"></div>
                        <span className="text-sm text-gray-600">Loading emails...</span>
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
        
        {/* Actions */}
        <div className="px-6 py-4 bg-gray-50 rounded-b-lg flex gap-3">
          <button
            onClick={handleCloseDialog}
            className="flex-1 bg-gray-500 hover:bg-gray-600 text-white font-medium py-2 px-4 rounded transition-colors duration-200"
            disabled={saving}
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving || !selectedUser || loading}
            className="flex-1 bg-primary hover:bg-blue-800 text-white font-medium py-2 px-4 rounded transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? (
              <div className="flex items-center justify-center">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Saving...
              </div>
            ) : (
              'Save Changes'
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ModifyUserDialog; 