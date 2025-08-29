import React, { useState, useEffect } from 'react';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import CaptchaImage from './CaptchaImage';
import axios from 'axios';

// Configure axios defaults
axios.defaults.withCredentials = true;
axios.defaults.headers.common['Content-Type'] = 'application/json';

const Body = () => {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isOtpStep, setIsOtpStep] = useState(false);
  const [currentUsername, setCurrentUsername] = useState('');
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    captcha: '',
    captchaValue: '', // Remove hardcoded value
    otp: ''
  });

  // Generate captcha on component mount
  useEffect(() => {
    generateCaptcha();
  }, []);

  // Function to generate a new captcha value
  const generateCaptcha = () => {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    const length = 6; // Length of captcha
    
    for (let i = 0; i < length; i++) {
      result += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    
    setFormData(prevState => ({ ...prevState, captchaValue: result }));
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!isOtpStep) {
      // Step 1: Initial login with credentials
      // Validate captcha
      if (formData.captcha !== formData.captchaValue) {
        setError('Invalid captcha. Please try again.');
        generateCaptcha();
        return;
      }

      try {
        // Send either username or email for authentication
        const loginData = {
          username: formData.username || '', // Send empty string if username is empty
          email: formData.email,
          password: formData.password
        };

        const response = await axios.post('http://localhost:8081/iislnet/api/auth/login', loginData);

        if (response.data && response.data.success) {
          // Store username for OTP verification
          setCurrentUsername(formData.username || formData.email);
          setIsOtpStep(true);
          setSuccess('OTP sent to your email. Please enter the OTP to complete login.');
        } else {
          setError('Invalid response from server');
        }
      } catch (error) {
        console.error('Login error:', error);
        if (error.response) {
          if (error.response.status === 401) {
            setError('Invalid username/email or password');
          } else if (error.response.status === 400) {
            setError(error.response.data?.message || 'Please fill in all required fields');
          } else {
            setError(error.response.data?.message || 'Login failed. Please try again.');
          }
        } else if (error.request) {
          setError('No response from server. Please try again later.');
        } else {
          setError('An error occurred. Please try again.');
        }
        generateCaptcha();
      }
    } else {
      // Step 2: OTP verification
      try {
        const otpData = {
          username: currentUsername,
          otp: formData.otp
        };

        const response = await axios.post('http://localhost:8081/iislnet/api/auth/verify-login-otp', otpData);

        if (response.data && response.data.accessToken) {
          // Store the token in localStorage
          localStorage.setItem('token', response.data.accessToken);
          localStorage.setItem('roles', JSON.stringify(response.data.roles));
          localStorage.setItem('roleIds', JSON.stringify(response.data.roleIds));
          
          // Extract and store username from token
          try {
            const payload = JSON.parse(atob(response.data.accessToken.split('.')[1]));
            localStorage.setItem('username', payload.username || '');
          } catch (e) {
            console.error('Error extracting username from token:', e);
          }
          
          // Set the default Authorization header for future requests
          axios.defaults.headers.common['Authorization'] = `Bearer ${response.data.accessToken}`;
          
          // Reset form and redirect to welcome page
          setIsOtpStep(false);
          setCurrentUsername('');
          setFormData({
            username: '',
            email: '',
            password: '',
            captcha: '',
            captchaValue: formData.captchaValue,
            otp: ''
          });
          navigate('/welcome');
        } else {
          setError('Invalid response from server');
        }
      } catch (error) {
        console.error('OTP verification error:', error);
        if (error.response) {
          if (error.response.status === 401) {
            setError('Invalid or expired OTP');
          } else if (error.response.status === 400) {
            setError(error.response.data?.message || 'Please enter a valid OTP');
          } else {
            setError(error.response.data?.message || 'OTP verification failed. Please try again.');
          }
        } else if (error.request) {
          setError('No response from server. Please try again later.');
        } else {
          setError('An error occurred. Please try again.');
        }
      }
    }
  };

  const handleReset = () => {
    setFormData({
      username: '',
      email: '',
      password: '',
      captcha: '',
      captchaValue: formData.captchaValue, // Keep current captcha value on reset
      otp: ''
    });
    setError('');
    setSuccess('');
    setIsOtpStep(false);
    setCurrentUsername('');
  };

  const handleBackToLogin = () => {
    setIsOtpStep(false);
    setCurrentUsername('');
    setError('');
    setSuccess('');
    setFormData(prev => ({
      ...prev,
      otp: ''
    }));
  };

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="max-w-md mx-auto">
        <div className="card">
          <h1 className="text-2xl font-bold text-center text-primary mb-6">
            NSE Indices Limited
          </h1>
          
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
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">
                Username
              </label>
              <input
                required
                type="text"
                id="username"
                name="username"
                value={formData.username}
                onChange={handleChange}
                disabled={isOtpStep}
                className="input-field disabled:bg-gray-100 disabled:cursor-not-allowed"
                autoFocus
              />
            </div>
            
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                Email ID
              </label>
              <input
                required
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                disabled={isOtpStep}
                className="input-field disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
            </div>
            
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <input
                required
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                disabled={isOtpStep}
                className="input-field disabled:bg-gray-100 disabled:cursor-not-allowed"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="captcha" className="block text-sm font-medium text-gray-700 mb-1">
                  Captcha
                </label>
                <input
                  required
                  type="text"
                  id="captcha"
                  name="captcha"
                  value={formData.captcha}
                  onChange={handleChange}
                  disabled={isOtpStep}
                  className="input-field disabled:bg-gray-100 disabled:cursor-not-allowed"
                />
              </div>
              <div>
                <CaptchaImage 
                  captchaValue={formData.captchaValue}
                  onRefresh={generateCaptcha}
                  disabled={isOtpStep}
                />
              </div>
            </div>
            
            {/* OTP Field - only show when in OTP step */}
            {isOtpStep && (
              <div>
                <p className="text-center text-primary font-bold mb-2">
                  Enter the OTP sent to your email
                </p>
                <label htmlFor="otp" className="block text-sm font-medium text-gray-700 mb-1">
                  OTP
                </label>
                <input
                  required
                  type="text"
                  id="otp"
                  name="otp"
                  value={formData.otp}
                  onChange={handleChange}
                  maxLength={6}
                  className="input-field"
                  autoFocus
                />
              </div>
            )}
            
            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                className="btn-primary flex-1"
              >
                {isOtpStep ? 'VERIFY OTP' : 'SUBMIT'}
              </button>
              <button
                type="button"
                onClick={isOtpStep ? handleBackToLogin : handleReset}
                className="btn-secondary flex-1"
              >
                {isOtpStep ? 'BACK' : 'RESET'}
              </button>
            </div>
            
            {/* Register Link */}
            <p className="text-center text-sm mt-4">
              Don't Remember Password?{' '}
              <RouterLink to="/forget-password" className="text-nse-orange hover:underline">
                Forget Password
              </RouterLink>
            </p>
          </form>
        </div>

        {/* Note Section */}
        <div className="mt-8 p-4 bg-background rounded-lg max-w-2xl mx-auto">
          <h3 className="text-lg font-semibold mb-3">Note:</h3>
          <div className="space-y-2">
            <div className="flex items-start">
              <svg className="w-4 h-4 mr-2 mt-1 text-gray-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
              </svg>
              <span className="text-sm">Application supports only following browser versions:</span>
            </div>
            <div className="ml-6 space-y-1">
              <p className="text-sm">• Edge version 79 and above</p>
              <p className="text-sm">• Firefox version 63 and above</p>
              <p className="text-sm">• Chrome version 70 and above</p>
              <p className="text-sm">• Safari version 12.2 and above</p>
            </div>
            <div className="flex items-start">
              <svg className="w-4 h-4 mr-2 mt-1 text-gray-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
              </svg>
              <span className="text-sm">By entering into this system, you confirm that you have explicit permission for access. Unauthorized access to this system is forbidden and subject to Legal proceedings.</span>
            </div>
            <div className="flex items-start">
              <svg className="w-4 h-4 mr-2 mt-1 text-gray-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
              </svg>
              <span className="text-sm">Each file can be downloaded for maximum of 5 times (not per day). The File will be deleted after 1 week of its upload date</span>
            </div>
            <div className="flex items-start">
              <svg className="w-4 h-4 mr-2 mt-1 text-gray-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
              </svg>
              <span className="text-sm">The account will be locked if incorrect password is entered 3 times consecutively</span>
            </div>
            <div className="flex items-start">
              <svg className="w-4 h-4 mr-2 mt-1 text-gray-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
              </svg>
              <span className="text-sm">For data subscription and query or to unlock the account{' '}
                <a href="#" className="text-nse-orange hover:underline">'Click Here'</a>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Body; 