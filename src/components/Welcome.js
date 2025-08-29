import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import CreateFolderDialog from './CreateFolderDialog';
import UploadFileDialog from './UploadFileDialog';
import DeleteUserDialog from './DeleteUserDialog';
import GrantAccessDialog from './GrantAccessDialog';
import ChangePasswordDialog from './ChangePasswordDialog';
import ModifyUserDialog from './ModifyUserDialog';
import ChangeUserRoleDialog from './ChangeUserRoleDialog';
import Register from './Register';

const Welcome = () => {
  const navigate = useNavigate();
  const [userRoleIds, setUserRoleIds] = useState([]);
  const [selectedOption, setSelectedOption] = useState(null);
  const [openCreateFolderDialog, setOpenCreateFolderDialog] = useState(false);
  const [folders, setFolders] = useState([]);
  const [openUploadFileDialog, setOpenUploadFileDialog] = useState(false);
  const [openDeleteUserDialog, setOpenDeleteUserDialog] = useState(false);
  const [openGrantAccessDialog, setOpenGrantAccessDialog] = useState(false);
  const [openChangePasswordDialog, setOpenChangePasswordDialog] = useState(false);
  const [openModifyUserDialog, setOpenModifyUserDialog] = useState(false);
  const [openChangeUserRoleDialog, setOpenChangeUserRoleDialog] = useState(false);

  const [view, setView] = useState('options'); // 'options', 'folders', 'files'
  const [selectedFolder, setSelectedFolder] = useState(null);
  const [files, setFiles] = useState([]);
  const [filesLoading, setFilesLoading] = useState(false);

  useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
          navigate('/login');
          return;
        }
    const roleIds = JSON.parse(localStorage.getItem('roleIds')) || [];
    setUserRoleIds(roleIds);
  }, [navigate]);

  const isAdmin = userRoleIds.includes(1);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('roles');
    localStorage.removeItem('roleIds');
    localStorage.removeItem('username');
    navigate('/login');
  };

  const handleCreateFolderClick = () => {
    setOpenCreateFolderDialog(true);
  };

  const handleCloseCreateFolderDialog = () => {
    setOpenCreateFolderDialog(false);
  };

  const handleUploadFileClick = () => {
    setOpenUploadFileDialog(true);
  };

  const handleCloseUploadFileDialog = () => {
    setOpenUploadFileDialog(false);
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

  const handleBackToFolders = () => {
    setView('folders');
    setSelectedFolder(null);
    setFiles([]);
  };

  const handleBackToOptions = () => {
    setView('options');
    setSelectedFolder(null);
    setFiles([]);
  };

  const handleOptionSelect = (option) => {
    setSelectedOption(option);
    setView('folders');
  };

  const handleDeleteUserClick = () => {
    setOpenDeleteUserDialog(true);
  };

  const handleCloseDeleteUserDialog = () => {
    setOpenDeleteUserDialog(false);
  };

  const handleGrantAccessClick = () => {
    setOpenGrantAccessDialog(true);
  };

  const handleCloseGrantAccessDialog = () => {
    setOpenGrantAccessDialog(false);
  };

  const handleChangePasswordClick = () => {
    setOpenChangePasswordDialog(true);
  };

  const handleCloseChangePasswordDialog = () => {
    setOpenChangePasswordDialog(false);
  };

  const handleModifyUserClick = () => {
    setOpenModifyUserDialog(true);
  };

  const handleCloseModifyUserDialog = () => {
    setOpenModifyUserDialog(false);
  };

  const handleChangeUserRoleClick = () => {
    setOpenChangeUserRoleDialog(true);
  };

  const handleCloseChangeUserRoleDialog = () => {
    setOpenChangeUserRoleDialog(false);
  };

  const renderOptions = () => (
    <div className="max-w-4xl mx-auto p-6">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-primary mb-2">
          Welcome to NSE Indices Limited
        </h1>
        <p className="text-gray-600">
          Please select an option to proceed
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <button
          onClick={() => handleOptionSelect('create-folder')}
          className="p-6 bg-white rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-300 border border-gray-200 hover:border-primary"
        >
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                <path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Create Folder</h3>
            <p className="text-gray-600 text-sm">Create a new folder to organize your files</p>
          </div>
        </button>

        <button
          onClick={() => handleOptionSelect('upload-file')}
          className="p-6 bg-white rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-300 border border-gray-200 hover:border-primary"
        >
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Upload File</h3>
            <p className="text-gray-600 text-sm">Upload files to existing folders</p>
          </div>
        </button>

        {isAdmin && (
          <>
            <button
              onClick={handleDeleteUserClick}
              className="p-6 bg-white rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-300 border border-gray-200 hover:border-red-500"
            >
              <div className="text-center">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Delete User</h3>
                <p className="text-gray-600 text-sm">Remove user accounts from the system</p>
              </div>
            </button>

            <button
              onClick={handleGrantAccessClick}
              className="p-6 bg-white rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-300 border border-gray-200 hover:border-green-500"
            >
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Grant Access</h3>
                <p className="text-gray-600 text-sm">Give users access to specific folders</p>
              </div>
            </button>

            <button
              onClick={handleModifyUserClick}
              className="p-6 bg-white rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-300 border border-gray-200 hover:border-blue-500"
            >
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.372-.836 1.372-2.942 0-2.106a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Modify User</h3>
                <p className="text-gray-600 text-sm">Update user information and settings</p>
              </div>
            </button>

            <button
              onClick={handleChangeUserRoleClick}
              className="p-6 bg-white rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-300 border border-gray-200 hover:border-purple-500"
            >
              <div className="text-center">
                <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M6 6V5a3 3 0 013-3h2a3 3 0 013 3v1h2a2 2 0 012 2v3.57A22.952 22.952 0 0110 13a22.95 22.95 0 01-4-1.43V8a2 2 0 00-2-2H6zm2-1a1 1 0 011-1h2a1 1 0 011 1v1H8V5zm1 5a1 1 0 011-1h.01a1 1 0 110 2H10a1 1 0 01-1-1z" clipRule="evenodd" />
                    <path d="M2 13.692V16a2 2 0 002 2h12a2 2 0 002-2v-2.308A24.974 24.974 0 0110 15c-2.796 0-5.487-.46-8-1.308z" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Change User Role</h3>
                <p className="text-gray-600 text-sm">Modify user roles and permissions</p>
              </div>
            </button>
          </>
        )}

        <button
          onClick={handleChangePasswordClick}
          className="p-6 bg-white rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-300 border border-gray-200 hover:border-yellow-500"
        >
          <div className="text-center">
            <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-yellow-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Change Password</h3>
            <p className="text-gray-600 text-sm">Update your account password</p>
          </div>
        </button>
      </div>

      <div className="text-center mt-8">
        <button
          onClick={handleLogout}
          className="bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-6 rounded-lg transition-colors duration-200"
        >
          Logout
        </button>
      </div>
    </div>
  );

  const renderFolders = () => (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={handleBackToOptions}
          className="flex items-center text-gray-600 hover:text-gray-900 transition-colors duration-200"
        >
          <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
          </svg>
          Back to Options
        </button>
        <h2 className="text-2xl font-bold text-gray-900">
          {selectedOption === 'create-folder' ? 'Create Folder' : 'Upload File'}
        </h2>
      </div>

      {selectedOption === 'create-folder' && (
        <div className="text-center">
          <button
            onClick={handleCreateFolderClick}
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg transition-colors duration-200"
          >
            Create New Folder
          </button>
        </div>
      )}

      {selectedOption === 'upload-file' && (
        <div className="text-center">
          <button
            onClick={handleUploadFileClick}
            className="bg-green-600 hover:bg-green-700 text-white font-medium py-3 px-6 rounded-lg transition-colors duration-200"
          >
            Upload New File
          </button>
        </div>
      )}

      <div className="mt-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Available Folders</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {folders.map((folder, index) => (
            <button
              key={index}
              onClick={() => handleFolderClick(folder)}
              className="p-4 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 border border-gray-200 hover:border-blue-500 text-left"
            >
              <div className="flex items-center">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                  <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M2 6a2 2 0 012-2h5l2 2h5a2 2 0 012 2v6a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
                  </svg>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900">{folder}</h4>
                  <p className="text-sm text-gray-600">Click to view files</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  const renderFiles = () => (
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={handleBackToFolders}
          className="flex items-center text-gray-600 hover:text-gray-900 transition-colors duration-200"
        >
          <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
          </svg>
          Back to Folders
        </button>
        <h2 className="text-2xl font-bold text-gray-900">
          Files in {selectedFolder}
        </h2>
      </div>

      {filesLoading ? (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading files...</p>
        </div>
      ) : files.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-600">No files found in this folder.</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Files</h3>
          </div>
          <div className="divide-y divide-gray-200">
            {files.map((file, index) => (
              <div key={index} className="px-6 py-4 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center mr-3">
                      <svg className="w-4 h-4 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">{file.name}</h4>
                      <p className="text-sm text-gray-600">{file.size} bytes</p>
                    </div>
                  </div>
                  <button
                    onClick={() => window.open(file.downloadUrl, '_blank')}
                    className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium py-2 px-4 rounded transition-colors duration-200"
                  >
                    Download
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      {view === 'options' && renderOptions()}
      {view === 'folders' && renderFolders()}
      {view === 'files' && renderFiles()}

      {/* Dialogs */}
      <CreateFolderDialog
        open={openCreateFolderDialog}
        onClose={handleCloseCreateFolderDialog}
      />
      <UploadFileDialog
        open={openUploadFileDialog}
        onClose={handleCloseUploadFileDialog}
      />
      <DeleteUserDialog
        open={openDeleteUserDialog}
        onClose={handleCloseDeleteUserDialog}
      />
      <GrantAccessDialog
        open={openGrantAccessDialog}
        onClose={handleCloseGrantAccessDialog}
      />
      <ChangePasswordDialog
        open={openChangePasswordDialog}
        onClose={handleCloseChangePasswordDialog}
      />
      <ModifyUserDialog
        open={openModifyUserDialog}
        onClose={handleCloseModifyUserDialog}
      />
      <ChangeUserRoleDialog
        open={openChangeUserRoleDialog}
        onClose={handleCloseChangeUserRoleDialog}
      />
    </div>
  );
};

export default Welcome; 