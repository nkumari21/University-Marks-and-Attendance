
// src/pages/TeacherUpload.js
import { useState, useEffect } from "react";
import api from "../api";
import { useNavigate } from "react-router-dom";

export default function TeacherUpload() {
  const [files, setFiles] = useState([]);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [pendingRequests, setPendingRequests] = useState(0);
  const navigate = useNavigate();

  // Fetch uploaded files
  const fetchFiles = async () => {
    try {
      const res = await api.get("/teacher/uploaded-files");
      setUploadedFiles(res.data);
    } catch (err) {
      console.error("Failed to fetch files", err);
    }
  };

  // Fetch pending correction requests count
  const fetchPendingRequests = async () => {
    try {
      const res = await api.get("/teacher/corrections");
      setPendingRequests(res.data.length);
    } catch (err) {
      console.error("Failed to fetch corrections", err);
    }
  };

  useEffect(() => {
    fetchFiles();
    fetchPendingRequests();
  }, []);

  // Handle multiple file selection
  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    setFiles(selectedFiles);
  };

  // Upload multiple files
  const uploadFiles = async (endpoint) => {
    if (!files.length) return alert("Select files first");

    setUploading(true);

    try {
      const uploadPromises = files.map(async (file) => {
        const form = new FormData();
        form.append("file", file);

        try {
          const response = await api.post(endpoint, form);
          return {
            fileName: file.name,
            status: 'success',
            message: response.data
          };
        } catch (error) {
          return {
            fileName: file.name,
            status: 'error',
            message: error.response?.data?.message || 'Upload failed'
          };
        }
      });

      const results = await Promise.all(uploadPromises);

      // Show upload summary
      const successful = results.filter(r => r.status === 'success').length;
      const failed = results.filter(r => r.status === 'error').length;

      if (failed === 0) {
        alert(`All ${successful} files uploaded successfully!`);
      } else {
        alert(`${successful} files uploaded successfully, ${failed} files failed.\n\nCheck console for details.`);
        console.log('Upload results:', results);
      }

      // Reset and refresh
      setFiles([]);
      document.getElementById('file-input').value = ''; // Reset file input
      fetchFiles();

    } catch (err) {
      console.error("Upload error:", err);
      alert("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  // Upload single file (backward compatibility)
  const uploadFile = async (endpoint) => {
    if (!files.length) return alert("Select a file first");
    if (files.length > 1) return alert("Multiple files selected. Use multiple upload feature.");

    const form = new FormData();
    form.append("file", files[0]);

    try {
      await api.post(endpoint, form);
      alert("File uploaded successfully!");
      setFiles([]);
      document.getElementById('file-input').value = '';
      fetchFiles();
    } catch (err) {
      console.error(err);
      alert("Upload failed");
    }
  };

  // Delete file
  const deleteFile = async (fileName) => {
    if (!window.confirm("Delete this file permanently?")) return;

    try {
      await api.delete(`/teacher/uploaded-file/${fileName}`);
      alert("File deleted successfully!");
      fetchFiles();
    } catch (err) {
      console.error(err);
      alert("Failed to delete file");
    }
  };

  // File preview function
  const handleFilePreview = async (fileName) => {
    try {
      // Get file extension
      const fileExtension = fileName.split('.').pop().toLowerCase();

      if (fileExtension === 'csv') {
        // For CSV, open in new tab with proper URL
        const token = localStorage.getItem("token");
        const previewUrl = `http://localhost:5001/api/teacher/file-data/${fileName}?token=${token}`;

        // Open in new tab
        const newWindow = window.open(previewUrl, '_blank');

        // Focus the new window
        if (newWindow) {
          newWindow.focus();
        }
      } else {
        // For other files, download
        const response = await api.get(`/teacher/file-data/${fileName}`, {
          responseType: 'blob'
        });

        const blob = new Blob([response.data]);
        const url = window.URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }

    } catch (err) {
      console.error("Preview error:", err);
      alert("Failed to open file preview");
    }
  };

  // Remove file from selection
  const removeFileFromSelection = (index) => {
    const newFiles = [...files];
    newFiles.splice(index, 1);
    setFiles(newFiles);
  };

  // Navigate to corrections page
  const goToCorrections = () => {
    navigate("/teacher/corrections");
  };

  // Navigate to attendance page
  const goToAttendance = () => {
    navigate("/teacher/attendance");
  };
  const goToViewAttendance = () => {
  navigate("/teacher/view-attendance");
  };

  return (
    <div style={{ padding: 40 }}>
      {/* Header Section with Action Buttons */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 30,
        borderBottom: '2px solid #e0e0e0',
        paddingBottom: 20
      }}>
        <div>
          <h2 style={{ margin: 0, color: '#333' }}>Upload Excel/CSV Files</h2>
          <p style={{ margin: '5px 0 0 0', color: '#666' }}>
            Manage student marks and review correction requests
          </p>
        </div>

        {/* Action Buttons Container */}
        <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>

          <button
  onClick={goToViewAttendance}
  style={{
    background: "#17a2b8",
    color: "white",
    border: "none",
    padding: "12px 20px",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "16px",
    fontWeight: "600",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    transition: "all 0.3s ease",
    boxShadow: "0 4px 12px rgba(0,0,0,0.15)"
  }}
  onMouseOver={(e) => {
    e.target.style.transform = 'translateY(-2px)';
    e.target.style.boxShadow = '0 6px 20px rgba(0,0,0,0.2)';
  }}
  onMouseOut={(e) => {
    e.target.style.transform = 'translateY(0)';
    e.target.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
  }}
>
  <span>👁️</span>
  View All Attendance
</button>
          
          {/* Attendance Upload Button */}
          <button
            onClick={goToAttendance}
            style={{
              background: '#28a745',
              color: 'white',
              border: 'none',
              padding: '12px 20px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '16px',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              transition: 'all 0.3s ease',
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
            }}
            onMouseOver={(e) => {
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 6px 20px rgba(0,0,0,0.2)';
            }}
            onMouseOut={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
            }}
          >
            <span>📅</span>
            Upload Attendance
          </button>

          {/* Correction Requests Button */}
          <button
            onClick={goToCorrections}
            style={{
              background: pendingRequests > 0 ? '#ff6b6b' : '#6c757d',
              color: 'white',
              border: 'none',
              padding: '12px 20px',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '16px',
              fontWeight: '600',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              transition: 'all 0.3s ease',
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)'
            }}
            onMouseOver={(e) => {
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 6px 20px rgba(0,0,0,0.2)';
            }}
            onMouseOut={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
            }}
          >
            <span>📝</span>
            Correction Requests
            {pendingRequests > 0 && (
              <span style={{
                background: 'white',
                color: '#ff6b6b',
                borderRadius: '50%',
                width: '22px',
                height: '22px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '12px',
                fontWeight: 'bold'
              }}>
                {pendingRequests}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* File Upload Section */}
      <div style={{
        background: '#f8f9fa',
        padding: 25,
        borderRadius: 10,
        marginBottom: 30,
        border: '1px solid #e0e0e0'
      }}>
        <h3 style={{ marginTop: 0, color: '#333' }}>Upload New Files</h3>

        {/* File Selection */}
        <div style={{ marginBottom: 20 }}>
          <input
            id="file-input"
            type="file"
            multiple
            accept=".csv,.xlsx,.xls"
            onChange={handleFileChange}
            style={{
              marginRight: 10,
              marginBottom: 10,
              padding: '10px',
              border: '2px dashed #ccc',
              borderRadius: '5px',
              width: '100%',
              maxWidth: '400px'
            }}
          />
          <div style={{ fontSize: '12px', color: '#666' }}>
            Supported formats: CSV, Excel (.xlsx, .xls)
          </div>
        </div>

        {/* Selected Files Preview */}
        {files.length > 0 && (
          <div style={{ marginBottom: 20, padding: 15, border: '1px solid #ddd', borderRadius: 5, background: 'white' }}>
            <h4 style={{ margin: '0 0 15px 0', color: '#333' }}>Selected Files ({files.length}):</h4>
            <div style={{ maxHeight: 150, overflowY: 'auto' }}>
              {files.map((file, index) => (
                <div key={index} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px',
                  borderBottom: '1px solid #eee',
                  background: '#fafafa',
                  borderRadius: '5px',
                  marginBottom: '5px'
                }}>
                  <span style={{ fontSize: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span>📄</span>
                    {file.name} <span style={{ color: '#666' }}>({(file.size / 1024).toFixed(2)} KB)</span>
                  </span>
                  <button
                    onClick={() => removeFileFromSelection(index)}
                    style={{
                      background: '#dc3545',
                      color: 'white',
                      border: 'none',
                      borderRadius: '3px',
                      padding: '4px 8px',
                      fontSize: '12px',
                      cursor: 'pointer'
                    }}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Upload Buttons */}
        <div style={{ marginBottom: 10 }}>
          {files.length > 1 ? (
            // Multiple files upload
            <div>
              <button
                onClick={() => uploadFiles("/teacher/upload-csv")}
                disabled={uploading}
                style={{
                  background: uploading ? '#6c757d' : '#28a745',
                  color: 'white',
                  border: 'none',
                  padding: '12px 24px',
                  borderRadius: '6px',
                  cursor: uploading ? 'not-allowed' : 'pointer',
                  marginRight: '10px',
                  fontSize: '16px',
                  fontWeight: '600'
                }}
              >
                {uploading ? '📤 Uploading...' : `🚀 Upload ${files.length} Files`}
              </button>
              <span style={{ fontSize: '14px', color: '#666' }}>
                Upload all selected files at once
              </span>
            </div>
          ) : (
            // Single file upload
            <div>
              <button
                onClick={() => uploadFile("/teacher/upload-csv")}
                disabled={uploading}
                style={{
                  background: uploading ? '#6c757d' : '#007bff',
                  color: 'white',
                  border: 'none',
                  padding: '12px 24px',
                  borderRadius: '6px',
                  cursor: uploading ? 'not-allowed' : 'pointer',
                  marginRight: '10px',
                  fontSize: '16px',
                  fontWeight: '600'
                }}
              >
                {uploading ? '📤 Uploading...' : '📁 Upload CSV'}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Uploaded Files Section */}
      <div>
        <h3 style={{ marginBottom: 20, color: '#333', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span>📂</span>
          Uploaded Files ({uploadedFiles.length})
        </h3>

        {uploadedFiles.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '40px',
            color: '#666',
            background: '#f8f9fa',
            borderRadius: '10px',
            border: '2px dashed #ddd'
          }}>
            <div style={{ fontSize: '48px', marginBottom: '10px' }}>📁</div>
            <h4 style={{ margin: '0 0 10px 0' }}>No files uploaded yet</h4>
            <p>Upload your first CSV file to get started</p>
          </div>
        ) : (
          <div style={{
            background: 'white',
            borderRadius: '10px',
            border: '1px solid #e0e0e0',
            overflow: 'hidden'
          }}>
            <table style={{
              borderCollapse: "collapse",
              width: "100%",
              fontSize: '14px'
            }}>
              <thead>
                <tr style={{
                  background: 'linear-gradient(135deg, #667eea, #764ba2)',
                  color: 'white'
                }}>
                  <th style={{ padding: '15px 12px', textAlign: 'left', fontWeight: '600' }}>File Name</th>
                  <th style={{ padding: '15px 12px', textAlign: 'left', fontWeight: '600' }}>Total Records</th>
                  <th style={{ padding: '15px 12px', textAlign: 'left', fontWeight: '600' }}>Uploaded On</th>
                  <th style={{ padding: '15px 12px', textAlign: 'left', fontWeight: '600' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {uploadedFiles.map((f, index) => (
                  <tr key={f.fileName} style={{
                    borderBottom: '1px solid #f0f0f0',
                    background: index % 2 === 0 ? '#fafafa' : 'white'
                  }}>
                    <td style={{ padding: '12px' }}>
                      <button
                        onClick={() => handleFilePreview(f.fileName)}
                        style={{
                          background: "none",
                          border: "none",
                          color: "#007bff",
                          textDecoration: "underline",
                          cursor: "pointer",
                          fontSize: '14px',
                          padding: 0,
                          textAlign: 'left'
                        }}
                      >
                        📊 {f.fileName}
                      </button>
                    </td>
                    <td style={{ padding: '12px', color: '#333' }}>{f.count} records</td>
                    <td style={{ padding: '12px', color: '#666' }}>{new Date(f.latestUpload).toLocaleString()}</td>
                    <td style={{ padding: '12px' }}>
                      <button
                        onClick={() => deleteFile(f.fileName)}
                        style={{
                          background: "#dc3545",
                          color: "white",
                          border: "none",
                          padding: "6px 12px",
                          cursor: "pointer",
                          borderRadius: "4px",
                          fontSize: '12px'
                        }}
                      >
                        🗑️ Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Upload Progress (optional) */}
      {uploading && (
        <div style={{
          marginTop: 20,
          padding: 15,
          background: '#e7f3ff',
          border: '1px solid #b3d9ff',
          borderRadius: '8px'
        }}>
          <p style={{ margin: '0 0 10px 0', color: '#0066cc', fontWeight: '600' }}>
            ⏳ Uploading {files.length} files... Please wait.
          </p>
          <div style={{
            width: '100%',
            height: '6px',
            background: '#cce5ff',
            borderRadius: '3px',
            overflow: 'hidden'
          }}>
            <div style={{
              width: '100%',
              height: '100%',
              background: '#0066cc',
              animation: 'pulse 1.5s infinite'
            }}></div>
          </div>
          <style>
            {`
              @keyframes pulse {
                0% { opacity: 1; }
                50% { opacity: 0.5; }
                100% { opacity: 1; }
              }
            `}
          </style>
        </div>
      )}
    </div>
  );
}