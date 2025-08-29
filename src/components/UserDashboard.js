import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const UserDashboard = () => {
  const navigate = useNavigate();
  const [view, setView] = useState('options'); // 'options', 'folders', 'files'
  const [folders, setFolders] = useState([]);
  const [selectedFolder, setSelectedFolder] = useState(null);
  const [files, setFiles] = useState([]);
  const [filesLoading, setFilesLoading] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('roles');
    navigate('/login');
  };
  
  const handleFolderClick = async (folderName) => {
    setSelectedFolder(folderName);
    setView('files');
    setFilesLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:8081/iislnet/api/folders/list-files/${folderName}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      setFiles(response.data);
    } catch (error) {
      console.error(`Error fetching files for folder ${folderName}:`, error);
      alert('Failed to load files.');
    } finally {
      setFilesLoading(false);
    }
  };
  
  const handleFileClick = async (folderName, fileName) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:8081/iislnet/api/folders/download/${folderName}/${fileName}`, {
        headers: {
          Authorization: `Bearer ${token}`
        },
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading file:', error);
      alert('Failed to download file.');
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="card">
          <h1 className="text-3xl font-bold text-center text-gray-900 mb-8">
            Welcome to Your Dashboard
          </h1>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {/* Sidebar */}
            <div className="md:col-span-1">
              <div className="flex flex-col gap-4">
                <button
                  className="w-full bg-primary hover:bg-blue-800 text-white font-medium py-3 px-4 rounded transition-colors duration-200"
                  onClick={() => {
                    const fetchFolders = async () => {
                      try {
                        const token = localStorage.getItem('token');
                        const response = await axios.get('http://localhost:8081/iislnet/api/folders/list', {
                          headers: {
                            Authorization: `Bearer ${token}`
                          }
                        });
                        setFolders(response.data);
                        setView('folders');
                      } catch (error) {
                        console.error('Error fetching folders:', error);
                        alert('Failed to load folders.');
                      }
                    };
                    fetchFolders();
                  }}
                >
                  View Folders
                </button>
                
                <button
                  className="w-full bg-secondary hover:bg-orange-600 text-white font-medium py-3 px-4 rounded transition-colors duration-200"
                  onClick={() => setView('options')}
                >
                  Dashboard Options
                </button>
                
                <button
                  className="w-full bg-red-600 hover:bg-red-700 text-white font-medium py-3 px-4 rounded transition-colors duration-200"
                  onClick={handleLogout}
                >
                  Logout
                </button>
              </div>
            </div>
            
            {/* Main Content */}
            <div className="md:col-span-3">
              {view === 'options' && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                    Dashboard Options
                  </h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-6 bg-blue-50 border border-blue-200 rounded-lg">
                      <h3 className="text-lg font-medium text-blue-900 mb-2">
                        View Folders
                      </h3>
                      <p className="text-blue-700 mb-4">
                        Access and manage your available folders and files.
                      </p>
                      <button
                        className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded transition-colors duration-200"
                        onClick={() => {
                          const fetchFolders = async () => {
                            try {
                              const token = localStorage.getItem('token');
                              const response = await axios.get('http://localhost:8081/iislnet/api/folders/list', {
                                headers: {
                                  Authorization: `Bearer ${token}`
                                }
                              });
                              setFolders(response.data);
                              setView('folders');
                            } catch (error) {
                              console.error('Error fetching folders:', error);
                              alert('Failed to load folders.');
                            }
                          };
                          fetchFolders();
                        }}
                      >
                        Browse Folders
                      </button>
                    </div>
                    
                    <div className="p-6 bg-green-50 border border-green-200 rounded-lg">
                      <h3 className="text-lg font-medium text-green-900 mb-2">
                        File Management
                      </h3>
                      <p className="text-green-700 mb-4">
                        Download and manage files within your accessible folders.
                      </p>
                      <button
                        className="bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded transition-colors duration-200"
                        onClick={() => {
                          const fetchFolders = async () => {
                            try {
                              const token = localStorage.getItem('token');
                              const response = await axios.get('http://localhost:8081/iislnet/api/folders/list', {
                                headers: {
                                  Authorization: `Bearer ${token}`
                                }
                              });
                              setFolders(response.data);
                              setView('folders');
                            } catch (error) {
                              console.error('Error fetching folders:', error);
                              alert('Failed to load folders.');
                            }
                          };
                          fetchFolders();
                        }}
                      >
                        Manage Files
                      </button>
                    </div>
                  </div>
                </div>
              )}
              
              {view === 'folders' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-semibold text-gray-900">
                      Available Folders
                    </h2>
                    <button
                      onClick={() => setView('options')}
                      className="flex items-center text-blue-600 hover:text-blue-800 transition-colors duration-200"
                    >
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                      </svg>
                      Back to Options
                    </button>
                  </div>
                  
                  {folders.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-gray-500">No folders available.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {folders.map((folder, index) => (
                        <div
                          key={index}
                          className="p-4 bg-white border border-gray-200 rounded-lg hover:shadow-md transition-shadow duration-200 cursor-pointer"
                          onClick={() => handleFolderClick(folder.name)}
                        >
                          <div className="flex items-center">
                            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                              <svg className="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
                              </svg>
                            </div>
                            <div>
                              <h3 className="font-medium text-gray-900">{folder.name}</h3>
                              <p className="text-sm text-gray-500">{folder.title}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
              
              {view === 'files' && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-semibold text-gray-900">
                      Files in {selectedFolder}
                    </h2>
                    <button
                      onClick={() => setView('folders')}
                      className="flex items-center text-blue-600 hover:text-blue-800 transition-colors duration-200"
                    >
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                      </svg>
                      Back to Folders
                    </button>
                  </div>
                  
                  {filesLoading ? (
                    <div className="flex justify-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                    </div>
                  ) : files.length === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-gray-500">No files found in this folder.</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {files.map((file, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors duration-200"
                        >
                          <div className="flex items-center">
                            <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center mr-3">
                              <svg className="w-5 h-5 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                              </svg>
                            </div>
                            <span className="text-gray-900">{file.name}</span>
                          </div>
                          <button
                            onClick={() => handleFileClick(selectedFolder, file.name)}
                            className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded transition-colors duration-200"
                          >
                            Download
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard; 