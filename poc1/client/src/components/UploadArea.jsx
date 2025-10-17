import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { useMutation } from 'react-query';
import { uploadAsset } from '../api';

const UploadArea = ({ onAssetSelect }) => {
  const [uploadError, setUploadError] = useState(null);

  const upload = useMutation(uploadAsset, {
    onSuccess: (data, variables) => {
      onAssetSelect({
        id: data.assetId,
        file: variables
      });
    },
    onError: (error) => {
      setUploadError(error.response?.data?.message || 'Error uploading file');
    }
  });

  const onDrop = useCallback((acceptedFiles) => {
    setUploadError(null);
    const file = acceptedFiles[0];
    if (file) {
      upload.mutate(file);
    }
  }, [upload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.png', '.jpg', '.jpeg'],
      'video/*': ['.mp4', '.webm']
    },
    maxSize: 200 * 1024 * 1024,
    multiple: false
  });

  return (
    <div className="flex flex-col items-center justify-center">
      <div
        {...getRootProps()}
        className={`w-full max-w-3xl h-80 border-2 border-dashed rounded-2xl p-12 flex flex-col items-center justify-center cursor-pointer transition-all duration-300 shadow-lg ${
          isDragActive 
            ? 'border-indigo-500 bg-indigo-50 scale-105' 
            : 'border-gray-300 bg-white hover:border-indigo-400 hover:shadow-xl'
        }`}
      >
        <input {...getInputProps()} />
        
        {upload.isLoading ? (
          <div className="flex flex-col items-center">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-indigo-200 border-t-indigo-600 mb-4" />
            <p className="text-gray-700 text-lg font-medium">Uploading your file...</p>
          </div>
        ) : (
          <div className="text-center">
            <div className="mb-6">
              <svg
                className="mx-auto h-20 w-20 text-indigo-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                />
              </svg>
            </div>
            
            <h3 className="text-2xl font-semibold text-gray-800 mb-2">
              {isDragActive ? (
                "Drop it here! 🎯"
              ) : (
                "Upload Your Screenshot or Video"
              )}
            </h3>
            
            <p className="text-gray-600 mb-4">
              Drag and drop, or click to browse
            </p>
            
            <div className="flex items-center justify-center gap-4 text-sm text-gray-500">
              <span className="px-3 py-1 bg-gray-100 rounded-full">PNG</span>
              <span className="px-3 py-1 bg-gray-100 rounded-full">JPG</span>
              <span className="px-3 py-1 bg-gray-100 rounded-full">MP4</span>
              <span className="px-3 py-1 bg-gray-100 rounded-full">WebM</span>
            </div>
            
            <p className="mt-3 text-xs text-gray-400">
              Maximum file size: 200MB
            </p>
          </div>
        )}
      </div>

      {uploadError && (
        <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-600 text-center font-medium">{uploadError}</p>
        </div>
      )}
    </div>
  );
};

export default UploadArea;