import React, { useState, useEffect } from 'react';
import axios from 'axios';

const ChangePasswordDialog = ({ open, handleClose }) => {
  const [formData, setFormData] = useState({
    username: '',
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [validating, setValidating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [currentPasswordValid, setCurrentPasswordValid] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [passwordFeedback, setPasswordFeedback] = useState('');
  const [currentPasswordTouched, setCurrentPasswordTouched] = useState(false);
  const [confirmPasswordTouched, setConfirmPasswordTouched] = useState(false);

  useEffect(() => {
    if (open) {
      // Get username from localStorage
      const username = localStorage.getItem('username');
      setFormData({
        username: username || '',
        oldPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
      setError('');
      setSuccess('');
      setCurrentPasswordValid(false);
      setPasswordStrength(0);
      setPasswordFeedback('');
      setCurrentPasswordTouched(false);
      setConfirmPasswordTouched(false);
    }
  }, [open]);

  const validatePassword = (password) => {
    let strength = 0;
    let feedback = [];

    if (password.length >= 8) strength++;
    else feedback.push('At least 8 characters');

    if (/[a-z]/.test(password)) strength++;
    else feedback.push('At least one lowercase letter');

    if (/[A-Z]/.test(password)) strength++;
    else feedback.push('At least one uppercase letter');

    if (/[0-9]/.test(password)) strength++;
    else feedback.push('At least one number');

    if (/[^A-Za-z0-9]/.test(password)) strength++;
    else feedback.push('At least one special character');

    setPasswordStrength(strength);
    setPasswordFeedback(feedback.join(', '));
    return strength === 5;
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    if (field === 'newPassword') {
      validatePassword(value);
    }
    if (field === 'oldPassword') {
      setCurrentPasswordTouched(true);
    }
    if (field === 'confirmPassword') {
      setConfirmPasswordTouched(true);
    }
    // Clear errors when user starts typing
    if (error) setError('');
  };

  const validateCurrentPassword = async () => {
    if (!formData.oldPassword.trim()) {
      setError('Please enter your current password');
      return;
    }

    setValidating(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('http://localhost:8081/iislnet/api/users/validate-password', {
        username: formData.username,
        password: formData.oldPassword
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        setCurrentPasswordValid(true);
        setSuccess('Current password is valid');
      } else {
        setCurrentPasswordValid(false);
        setError('Invalid current password');
      }
    } catch (error) {
      console.error('Password validation error:', error);
      setCurrentPasswordValid(false);
      setError(error.response?.data?.message || 'Failed to validate password');
    } finally {
      setValidating(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.oldPassword.trim()) {
      setError('Please enter your current password');
      return;
    }

    if (!currentPasswordValid) {
      setError('Please validate your current password first');
      return;
    }

    if (!formData.newPassword.trim()) {
      setError('Please enter a new password');
      return;
    }

    if (passwordStrength < 5) {
      setError('Please enter a strong password that meets all requirements');
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setError('New password and confirm password do not match');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('http://localhost:8081/iislnet/api/users/change-password', {
        username: formData.username,
        oldPassword: formData.oldPassword,
        newPassword: formData.newPassword
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        setSuccess('Password changed successfully!');
        setTimeout(() => {
          handleCloseDialog();
        }, 2000);
      } else {
        setError(response.data.message || 'Failed to change password');
      }
    } catch (error) {
      console.error('Password change error:', error);
      setError(error.response?.data?.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  const handleCloseDialog = () => {
    setFormData({
      username: '',
      oldPassword: '',
      newPassword: '',
      confirmPassword: ''
    });
    setError('');
    setSuccess('');
    setCurrentPasswordValid(false);
    setPasswordStrength(0);
    setPasswordFeedback('');
    setCurrentPasswordTouched(false);
    setConfirmPasswordTouched(false);
    handleClose();
  };

  const getPasswordStrengthColor = () => {
    if (passwordStrength <= 2) return '#ef4444';
    if (passwordStrength <= 3) return '#f97316';
    if (passwordStrength <= 4) return '#eab308';
    return '#22c55e';
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4">
        {/* Header */}
        <div className="bg-primary text-white px-6 py-4 rounded-t-lg">
          <h2 className="text-lg font-semibold">Change Password</h2>
        </div>
        
        {/* Content */}
        <div className="p-6 space-y-4">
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
          
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Username */}
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">
                Username
              </label>
              <input
                type="text"
                id="username"
                value={formData.username}
                className="input-field bg-gray-100 cursor-not-allowed"
                disabled
              />
            </div>
            
            {/* Current Password */}
            <div>
              <label htmlFor="oldPassword" className="block text-sm font-medium text-gray-700 mb-1">
                Current Password
              </label>
              <div className="flex gap-2">
                <input
                  type="password"
                  id="oldPassword"
                  value={formData.oldPassword}
                  onChange={(e) => handleInputChange('oldPassword', e.target.value)}
                  className="input-field flex-1"
                  required
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={validateCurrentPassword}
                  disabled={loading || !formData.oldPassword.trim()}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {validating ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  ) : (
                    'Validate'
                  )}
                </button>
              </div>
              {currentPasswordTouched && !currentPasswordValid && (
                <p className="text-sm text-red-600 mt-1">
                  Please validate your current password
                </p>
              )}
            </div>
            
            {/* New Password */}
            <div>
              <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 mb-1">
                New Password
              </label>
              <input
                type="password"
                id="newPassword"
                value={formData.newPassword}
                onChange={(e) => handleInputChange('newPassword', e.target.value)}
                className="input-field"
                required
                disabled={loading || !currentPasswordValid}
              />
              
              {formData.newPassword && (
                <div className="mt-2">
                  <div className="flex items-center mb-2">
                    <span className="text-xs text-gray-600 mr-2">
                      Password Strength:
                    </span>
                    <div className="flex-1 bg-gray-200 rounded-full h-2 mr-2">
                      <div
                        className="h-2 rounded-full transition-all duration-300"
                        style={{
                          width: `${(passwordStrength / 5) * 100}%`,
                          backgroundColor: getPasswordStrengthColor()
                        }}
                      ></div>
                    </div>
                    <span className="text-xs font-bold text-gray-700">
                      {passwordStrength}/5
                    </span>
                  </div>
                  {passwordFeedback && (
                    <p className="text-xs text-gray-500">
                      Missing: {passwordFeedback}
                    </p>
                  )}
                </div>
              )}
            </div>
            
            {/* Confirm Password */}
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
                Confirm New Password
              </label>
              <input
                type="password"
                id="confirmPassword"
                value={formData.confirmPassword}
                onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                className="input-field"
                required
                disabled={loading || !currentPasswordValid}
              />
              {confirmPasswordTouched && formData.confirmPassword && formData.newPassword !== formData.confirmPassword && (
                <p className="text-sm text-red-600 mt-1">
                  Passwords do not match
                </p>
              )}
            </div>
            
            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || !currentPasswordValid || passwordStrength < 5 || formData.newPassword !== formData.confirmPassword}
              className="w-full bg-primary hover:bg-blue-800 text-white font-medium py-2 px-4 rounded transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Changing Password...
                </div>
              ) : (
                'Change Password'
              )}
            </button>
          </form>
        </div>
        
        {/* Actions */}
        <div className="px-6 py-4 bg-gray-50 rounded-b-lg">
          <button
            onClick={handleCloseDialog}
            className="w-full bg-gray-500 hover:bg-gray-600 text-white font-medium py-2 px-4 rounded transition-colors duration-200"
            disabled={loading}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChangePasswordDialog; 