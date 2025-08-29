import React, { useState } from 'react';
import axios from 'axios';

const ForgetPassword = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    otp: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [passwordFeedback, setPasswordFeedback] = useState('');

  const steps = [
    'Enter Username and Email',
    'Enter OTP',
    'Set New Password'
  ];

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
    
    // Clear errors when user starts typing
    if (error) setError('');
  };

  const handleGenerateOtp = async () => {
    if (!formData.username.trim() || !formData.email.trim()) {
      setError('Please enter both username and email');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await axios.post('http://localhost:8081/iislnet/api/users/reset-password', {
        username: formData.username.trim(),
        email: formData.email.trim()
      });

      if (response.data.success) {
        setSuccess('OTP has been sent to your email. Please check your inbox.');
        setActiveStep(1);
      } else {
        setError(response.data.message || 'Failed to send OTP');
      }
    } catch (error) {
      console.error('Error generating OTP:', error);
      setError(error.response?.data?.message || 'Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!formData.otp.trim()) {
      setError('Please enter the OTP');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await axios.post('http://localhost:8081/iislnet/api/users/verify-otp', {
        username: formData.username.trim(),
        email: formData.email.trim(),
        otp: formData.otp.trim()
      });

      if (response.data.success) {
        setSuccess('OTP verified successfully. Please set your new password.');
        setActiveStep(2);
      } else {
        setError(response.data.message || 'Invalid OTP');
      }
    } catch (error) {
      console.error('Error verifying OTP:', error);
      setError(error.response?.data?.message || 'Failed to verify OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!formData.newPassword.trim()) {
      setError('Please enter a new password');
      return;
    }

    if (passwordStrength < 5) {
      setError('Please enter a strong password that meets all requirements');
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setError('Password and confirm password do not match');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await axios.post('http://localhost:8081/iislnet/api/users/change-password', {
        username: formData.username.trim(),
        email: formData.email.trim(),
        otp: formData.otp.trim(),
        newPassword: formData.newPassword
      });

      if (response.data.success) {
        setSuccess('Password reset successfully! You can now login with your new password.');
        // Reset form
        setFormData({
          username: '',
          email: '',
          otp: '',
          newPassword: '',
          confirmPassword: ''
        });
        setActiveStep(0);
        setPasswordStrength(0);
        setPasswordFeedback('');
      } else {
        setError(response.data.message || 'Failed to reset password');
      }
    } catch (error) {
      console.error('Error resetting password:', error);
      setError(error.response?.data?.message || 'Failed to reset password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getPasswordStrengthColor = () => {
    if (passwordStrength <= 2) return '#ef4444';
    if (passwordStrength <= 3) return '#f97316';
    if (passwordStrength <= 4) return '#eab308';
    return '#22c55e';
  };

  const renderStepContent = () => {
    switch (activeStep) {
      case 0:
        return (
          <div className="space-y-4">
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">
                Username
              </label>
              <input
                type="text"
                id="username"
                value={formData.username}
                onChange={(e) => handleInputChange('username', e.target.value)}
                className="input-field"
                required
                disabled={loading}
              />
            </div>
            
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                id="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                className="input-field"
                required
                disabled={loading}
              />
            </div>
            
            <button
              type="button"
              onClick={handleGenerateOtp}
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Sending OTP...
                </div>
              ) : (
                'Send OTP'
              )}
            </button>
          </div>
        );

      case 1:
        return (
          <div className="space-y-4">
            <div>
              <label htmlFor="otp" className="block text-sm font-medium text-gray-700 mb-1">
                OTP
              </label>
              <input
                type="text"
                id="otp"
                value={formData.otp}
                onChange={(e) => handleInputChange('otp', e.target.value)}
                className="input-field"
                required
                disabled={loading}
                maxLength={6}
                placeholder="Enter 6-digit OTP"
              />
            </div>
            
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setActiveStep(0)}
                className="flex-1 bg-gray-500 hover:bg-gray-600 text-white font-medium py-2 px-4 rounded transition-colors duration-200"
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleVerifyOtp}
                disabled={loading}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Verifying...
                  </div>
                ) : (
                  'Verify OTP'
                )}
              </button>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-4">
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
                disabled={loading}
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
                disabled={loading}
              />
            </div>
            
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setActiveStep(1)}
                className="flex-1 bg-gray-500 hover:bg-gray-600 text-white font-medium py-2 px-4 rounded transition-colors duration-200"
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleResetPassword}
                disabled={loading}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Resetting Password...
                  </div>
                ) : (
                  'Reset Password'
                )}
              </button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="max-w-md mx-auto">
        <div className="card">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-semibold text-gray-900 mb-2">
              Forgot Password
            </h1>
            <p className="text-gray-600">
              Follow the steps to reset your password
            </p>
          </div>

          {/* Stepper */}
          <div className="mb-6">
            <div className="flex items-center justify-between">
              {steps.map((step, index) => (
                <div key={index} className="flex items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    index <= activeStep 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-gray-200 text-gray-600'
                  }`}>
                    {index + 1}
                  </div>
                  {index < steps.length - 1 && (
                    <div className={`w-16 h-0.5 mx-2 ${
                      index < activeStep ? 'bg-blue-600' : 'bg-gray-200'
                    }`}></div>
                  )}
                </div>
              ))}
            </div>
            <div className="flex justify-between mt-2">
              {steps.map((step, index) => (
                <span
                  key={index}
                  className={`text-xs text-center ${
                    index <= activeStep ? 'text-blue-600 font-medium' : 'text-gray-500'
                  }`}
                  style={{ width: '80px' }}
                >
                  {step}
                </span>
              ))}
            </div>
          </div>
          
          {error && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded">
              {error}
            </div>
          )}
          
          {success && (
            <div className="mb-4 p-3 bg-green-100 border border-green-400 text-green-700 rounded">
              {success}
            </div>
          )}
          
          {renderStepContent()}
          
          <div className="text-center mt-6">
            <a href="/login" className="text-blue-600 hover:underline">
              Back to Login
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForgetPassword; 