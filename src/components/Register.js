import React, { useState } from 'react';
import axios from 'axios';

const Register = () => {
  const [formData, setFormData] = useState({
    username: '',
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    contactNumber: '',
    country: '',
    role: 'CLIENT', // Default to CLIENT
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [passwordFeedback, setPasswordFeedback] = useState('');

  // List of 80 countries including India at the top
  const countries = [
    'India', 'United States', 'China', 'Japan', 'Germany', 'United Kingdom', 'France', 'Italy', 'Canada', 'Brazil',
    'Russia', 'South Korea', 'Australia', 'Spain', 'Mexico', 'Indonesia', 'Netherlands', 'Saudi Arabia', 'Turkey', 'Switzerland',
    'Poland', 'Argentina', 'Sweden', 'Belgium', 'Thailand', 'Iran', 'Austria', 'Norway', 'United Arab Emirates', 'Israel',
    'Singapore', 'Malaysia', 'Philippines', 'South Africa', 'Denmark', 'Egypt', 'Ireland', 'Colombia', 'Chile', 'Finland',
    'Pakistan', 'Greece', 'Czech Republic', 'Portugal', 'New Zealand', 'Romania', 'Peru', 'Hungary', 'Ukraine', 'Kazakhstan',
    'Algeria', 'Qatar', 'Kuwait', 'Morocco', 'Slovakia', 'Croatia', 'Bulgaria', 'Tunisia', 'Serbia', 'Lithuania',
    'Slovenia', 'Latvia', 'Estonia', 'Cyprus', 'Luxembourg', 'Malta', 'Iceland', 'Montenegro', 'Albania', 'Macedonia',
    'Bosnia and Herzegovina', 'Moldova', 'Armenia', 'Georgia', 'Azerbaijan', 'Belarus', 'Kyrgyzstan', 'Tajikistan', 'Turkmenistan', 'Uzbekistan'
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
    
    if (field === 'password') {
      validatePassword(value);
    }
    
    // Clear errors when user starts typing
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.username.trim()) {
      setError('Username is required');
      return;
    }

    if (!formData.name.trim()) {
      setError('Name is required');
      return;
    }

    if (!formData.email.trim()) {
      setError('Email is required');
      return;
    }

    if (!formData.password.trim()) {
      setError('Password is required');
      return;
    }

    if (passwordStrength < 5) {
      setError('Please enter a strong password that meets all requirements');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Password and confirm password do not match');
      return;
    }

    if (!formData.contactNumber.trim()) {
      setError('Contact number is required');
      return;
    }

    if (!formData.country.trim()) {
      setError('Country is required');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await axios.post('http://localhost:8081/iislnet/api/users/register', {
        username: formData.username.trim(),
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        contactNumber: formData.contactNumber.trim(),
        country: formData.country.trim(),
        dob: '1990-01-01', // Default date since we removed DOB field
        role: formData.role // Send selected role
      });

      if (response.data.success) {
        setSuccess('Registration successful! You can now login with your credentials.');
        setFormData({
          username: '',
          name: '',
          email: '',
          password: '',
          confirmPassword: '',
          contactNumber: '',
          country: '',
          role: 'CLIENT' // Reset role to default
        });
        setPasswordStrength(0);
        setPasswordFeedback('');
      } else {
        setError(response.data.message || 'Registration failed');
      }
    } catch (error) {
      console.error('Registration error:', error);
      setError(error.response?.data?.message || 'Registration failed. Please try again.');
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

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="max-w-md mx-auto">
        <div className="card">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-semibold text-gray-900">
              Register
            </h1>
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
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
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
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                  Name
                </label>
                <input
                  type="text"
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className="input-field"
                  required
                  disabled={loading}
                />
              </div>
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
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="contactNumber" className="block text-sm font-medium text-gray-700 mb-1">
                  Contact Number
                </label>
                <input
                  type="text"
                  id="contactNumber"
                  value={formData.contactNumber}
                  onChange={(e) => handleInputChange('contactNumber', e.target.value)}
                  className="input-field"
                  required
                  disabled={loading}
                />
              </div>
              
              <div>
                <label htmlFor="country" className="block text-sm font-medium text-gray-700 mb-1">
                  Country
                </label>
                <select
                  id="country"
                  value={formData.country}
                  onChange={(e) => handleInputChange('country', e.target.value)}
                  className="input-field"
                  required
                  disabled={loading}
                >
                  <option value="">Select Country</option>
                  {countries.map((country) => (
                    <option key={country} value={country}>
                      {country}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            
            <div>
              <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">
                Role
              </label>
              <select
                id="role"
                value={formData.role}
                onChange={(e) => handleInputChange('role', e.target.value)}
                className="input-field"
                disabled={loading}
              >
                <option value="ADMIN">Admin</option>
                <option value="CLIENT">Client</option>
              </select>
            </div>
            
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <input
                type="password"
                id="password"
                value={formData.password}
                onChange={(e) => handleInputChange('password', e.target.value)}
                className="input-field"
                required
                disabled={loading}
              />
              
              {formData.password && (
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
                Confirm Password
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
            
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-900 hover:bg-blue-800 text-white font-medium py-2 px-4 rounded transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Registering...
                </div>
              ) : (
                'Register'
              )}
            </button>
            
            <p className="text-center text-sm text-gray-600">
              Already have an account?{' '}
              <a href="/login" className="text-blue-900 hover:underline">
                Login here
              </a>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register; 