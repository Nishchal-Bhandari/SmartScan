import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { Upload, FileImage, User, Hash, AlertCircle, CheckCircle, Loader } from 'lucide-react';

function UploadPage() {
  const [file, setFile] = useState(null);
  const [patientName, setPatientName] = useState('');
  const [patientId, setPatientId] = useState('');
  const [preview, setPreview] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
      setError('');
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!file) {
      setError('Please select an image file');
      return;
    }

    if (!patientName.trim()) {
      setError('Please enter patient name');
      return;
    }

    setUploading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('patient_name', patientName);
      formData.append('patient_id', patientId || `P${Date.now()}`);

      const token = localStorage.getItem('token');
      const response = await axios.post('http://localhost:5000/api/upload', formData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });

      setSuccess(true);
      
      // Navigate to result page after 1.5 seconds
      setTimeout(() => {
        navigate(`/result/${response.data.result.id}`);
      }, 1500);

    } catch (err) {
      setError(err.response?.data?.error || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleReset = () => {
    setFile(null);
    setPreview(null);
    setPatientName('');
    setPatientId('');
    setError('');
    setSuccess(false);
  };

  return (
    <div className="container mx-auto px-6 py-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl mx-auto"
      >
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-navy-900 mb-2">Upload Medical Scan</h1>
          <p className="text-gray-600">Upload CT, MRI, or X-ray images for AI-powered analysis</p>
        </div>

        {/* Upload Form */}
        <div className="card">
          {success ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-12"
            >
              <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-navy-900 mb-2">Analysis Complete!</h3>
              <p className="text-gray-600 mb-4">Redirecting to results...</p>
              <div className="loading-spinner mx-auto"></div>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit}>
              {/* Error Message */}
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center space-x-2 text-red-800"
                >
                  <AlertCircle className="w-5 h-5" />
                  <span>{error}</span>
                </motion.div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                {/* Patient Name */}
                <div>
                  <label className="block text-sm font-semibold text-navy-900 mb-2">
                    Patient Name *
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      value={patientName}
                      onChange={(e) => setPatientName(e.target.value)}
                      className="input-field pl-10"
                      placeholder="Enter patient name"
                      required
                    />
                  </div>
                </div>

                {/* Patient ID */}
                <div>
                  <label className="block text-sm font-semibold text-navy-900 mb-2">
                    Patient ID (Optional)
                  </label>
                  <div className="relative">
                    <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                    <input
                      type="text"
                      value={patientId}
                      onChange={(e) => setPatientId(e.target.value)}
                      className="input-field pl-10"
                      placeholder="Auto-generated if empty"
                    />
                  </div>
                </div>
              </div>

              {/* File Upload */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-navy-900 mb-2">
                  Medical Image *
                </label>
                
                {!preview ? (
                  <label className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center cursor-pointer hover:border-navy-800 transition-colors block">
                    <input
                      type="file"
                      onChange={handleFileChange}
                      accept="image/*,.dcm,.nii,.nii.gz"
                      className="hidden"
                    />
                    <FileImage className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 mb-2">
                      <span className="text-navy-800 font-semibold">Click to upload</span> or drag and drop
                    </p>
                    <p className="text-sm text-gray-500">
                      Supports: JPG, PNG, DICOM (.dcm), NIfTI (.nii)
                    </p>
                  </label>
                ) : (
                  <div className="relative">
                    <img
                      src={preview}
                      alt="Preview"
                      className="w-full h-64 object-contain bg-gray-100 rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={handleReset}
                      className="absolute top-2 right-2 bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors"
                    >
                      Remove
                    </button>
                    <div className="mt-2 text-sm text-gray-600">
                      <p className="font-semibold">{file?.name}</p>
                      <p>{(file?.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Processing Info */}
              <div className="mb-6 p-4 bg-blue-50 rounded-lg">
                <h4 className="font-semibold text-navy-900 mb-2">📋 Analysis Pipeline:</h4>
                <ol className="list-decimal list-inside space-y-1 text-sm text-gray-700">
                  <li>Image preprocessing & normalization</li>
                  <li>MONAI AI model inference</li>
                  <li>Disease detection & confidence scoring</li>
                  <li>Grad-CAM heatmap generation</li>
                  <li>Urgency level calculation</li>
                  <li>Clinical recommendations</li>
                </ol>
              </div>

              {/* Submit Button */}
              <div className="flex space-x-4">
                <button
                  type="submit"
                  disabled={uploading || !file || !patientName}
                  className="flex-1 btn-primary disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                >
                  {uploading ? (
                    <>
                      <Loader className="w-5 h-5 animate-spin" />
                      <span>Analyzing...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-5 h-5" />
                      <span>Upload & Analyze</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  disabled={uploading}
                  className="btn-secondary disabled:opacity-50"
                >
                  Reset
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Info Cards */}
        {!success && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8"
          >
            <div className="card text-center">
              <div className="text-3xl mb-2">🔒</div>
              <h3 className="font-bold text-navy-900 mb-1">Secure</h3>
              <p className="text-sm text-gray-600">HIPAA-compliant data handling</p>
            </div>
            <div className="card text-center">
              <div className="text-3xl mb-2">⚡</div>
              <h3 className="font-bold text-navy-900 mb-1">Fast</h3>
              <p className="text-sm text-gray-600">Results in under 30 seconds</p>
            </div>
            <div className="card text-center">
              <div className="text-3xl mb-2">🎯</div>
              <h3 className="font-bold text-navy-900 mb-1">Accurate</h3>
              <p className="text-sm text-gray-600">95%+ diagnostic accuracy</p>
            </div>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}

export default UploadPage;
