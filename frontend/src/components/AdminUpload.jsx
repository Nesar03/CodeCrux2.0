import { useParams, NavLink } from 'react-router';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { ArrowLeft, Upload } from 'lucide-react';
import axios from 'axios';
import axiosClient from '../utils/axiosClient'

function AdminUpload(){
    
    const {problemId}  = useParams();
    
    const [uploading, setUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [uploadedVideo, setUploadedVideo] = useState(null);
    
      const {
        register,
        handleSubmit,
        watch,
        formState: { errors },
        reset,
        setError,
        clearErrors
      } = useForm();
    
      const selectedFile = watch('videoFile')?.[0];
    
      // Upload video to Cloudinary
      const onSubmit = async (data) => {
        const file = data.videoFile[0];
        
        setUploading(true);
        setUploadProgress(0);
        clearErrors();
    
        try {
          // Step 1: Get upload signature from backend
          const signatureResponse = await axiosClient.get(`/video/create/${problemId}`);
          const { signature, timestamp, public_id, api_key, cloud_name, upload_url } = signatureResponse.data;
    
          // Step 2: Create FormData for Cloudinary upload
          const formData = new FormData();
          formData.append('file', file);
          formData.append('signature', signature);
          formData.append('timestamp', timestamp);
          formData.append('public_id', public_id);
          formData.append('api_key', api_key);
    
          // Step 3: Upload directly to Cloudinary
          const uploadResponse = await axios.post(upload_url, formData, {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
            onUploadProgress: (progressEvent) => {
              if (progressEvent.total) {
                setUploadProgress(Math.round((progressEvent.loaded * 100) / progressEvent.total));
              }
            },
          });
    
          const cloudinaryResult = uploadResponse.data;
    
          // Step 4: Save video metadata to backend
          const metadataResponse = await axiosClient.post('/video/save', {
            problemId:problemId,
            cloudinaryPublicId: cloudinaryResult.public_id,
            secureUrl: cloudinaryResult.secure_url,
            duration: cloudinaryResult.duration,
          });
    
          setUploadedVideo(metadataResponse.data.videoSolution);
          reset(); // Reset form after successful upload
          
        } catch (err) {
          console.error('Upload error:', err);
          setError('root', {
            type: 'manual',
            message: err.response?.data?.error?.message || err.response?.data?.error || err.response?.data?.message || 'Upload failed. Please try again.'
          });
        } finally {
          setUploading(false);
          setUploadProgress(0);
        }
      };
    
      // Format file size
      const formatFileSize = (bytes) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
      };
    
      // Format duration
      const formatDuration = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
      };
    
      return (
        <div className="min-h-screen bg-base-200 text-base-content">
          <div className="max-w-xl mx-auto px-4 sm:px-6 py-10">
            <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
              <div>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-teal-500/10 text-teal-400 border border-teal-500/25 mb-2">
                  Admin
                </span>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Upload Video</h1>
                <p className="text-sm text-base-content/55 mt-1">Attach a video editorial directly to Cloudinary (max 100 MB)</p>
              </div>
              <NavLink
                to="/admin/video"
                className="btn btn-sm btn-ghost border border-base-300 gap-1.5 text-base-content/75 hover:text-primary hover:border-primary/40"
              >
                <ArrowLeft size={16} />
                Back
              </NavLink>
            </div>

            <div className="rounded-2xl bg-base-100 border border-base-300 p-6 sm:p-7">
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                {/* File Input */}
                <div className="form-control w-full">
                  <label className="label pb-1.5">
                    <span className="label-text text-sm font-medium text-base-content/85">Choose video file</span>
                  </label>
                  <div className={`rounded-xl border border-dashed bg-base-200/60 p-5 transition-colors ${errors.videoFile ? 'border-error/60' : 'border-base-300 hover:border-primary/50'}`}>
                    <div className="flex items-center gap-3 mb-3 text-base-content/60">
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-teal-500/10 border border-teal-500/25 text-teal-400">
                        <Upload size={18} />
                      </span>
                      <div className="text-xs leading-relaxed">
                        <div className="font-medium text-base-content/85">Select a video file to upload</div>
                        <div className="text-base-content/50">MP4, WebM, MOV or any video format</div>
                      </div>
                    </div>
                    <input
                      type="file"
                      accept="video/*"
                      {...register('videoFile', {
                        required: 'Please select a video file',
                        validate: {
                          isVideo: (files) => {
                            if (!files || !files[0]) return 'Please select a video file';
                            const file = files[0];
                            return file.type.startsWith('video/') || 'Please select a valid video file';
                          },
                          fileSize: (files) => {
                            if (!files || !files[0]) return true;
                            const file = files[0];
                            const maxSize = 100 * 1024 * 1024; // 100MB
                            return file.size <= maxSize || 'File size must be less than 100MB';
                          }
                        }
                      })}
                      className={`file-input file-input-bordered w-full bg-base-100 border-base-300 text-sm ${errors.videoFile ? 'border-error' : ''}`}
                      disabled={uploading}
                    />
                  </div>
                  {errors.videoFile && (
                    <span className="text-error text-xs mt-1.5">{errors.videoFile.message}</span>
                  )}
                </div>

                {/* Selected File Info */}
                {selectedFile && (
                  <div className="rounded-xl bg-teal-500/10 border border-teal-500/25 px-4 py-3 text-sm">
                    <div className="text-xs font-semibold uppercase tracking-wider text-teal-400 mb-1">Selected File</div>
                    <p className="font-medium text-base-content truncate">{selectedFile.name}</p>
                    <p className="text-xs font-mono text-base-content/60 mt-0.5">{formatFileSize(selectedFile.size)}</p>
                  </div>
                )}

                {/* Upload Progress */}
                {uploading && (
                  <div className="space-y-2 rounded-xl bg-base-200/60 border border-base-300 p-4">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-base-content/75">Uploading...</span>
                      <span className="font-mono text-primary">{uploadProgress}%</span>
                    </div>
                    <progress
                      className="progress progress-primary w-full"
                      value={uploadProgress}
                      max="100"
                    ></progress>
                  </div>
                )}

                {/* Error Message */}
                {errors.root && (
                  <div className="rounded-xl bg-error/10 border border-error/30 text-error text-sm px-4 py-3">
                    {errors.root.message}
                  </div>
                )}

                {/* Success Message */}
                {uploadedVideo && (
                  <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 px-4 py-3.5 text-sm">
                    <div className="font-semibold text-emerald-400 mb-1">Upload Successful</div>
                    <p className="text-xs font-mono text-base-content/70">Duration: {formatDuration(uploadedVideo.duration)}</p>
                    <p className="text-xs text-base-content/60 mt-0.5">Uploaded: {new Date(uploadedVideo.uploadedAt).toLocaleString()}</p>
                  </div>
                )}

                {/* Upload Button */}
                <button
                  type="submit"
                  disabled={uploading}
                  className="btn btn-primary w-full font-semibold"
                >
                  {uploading && <span className="loading loading-spinner loading-sm"></span>}
                  {uploading ? 'Uploading...' : 'Upload Video'}
                </button>
              </form>
            </div>
          </div>
        </div>
    );
}


export default AdminUpload;